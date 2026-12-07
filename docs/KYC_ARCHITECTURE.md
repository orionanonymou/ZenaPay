# Architecture du module KYC — TchadPay

## 1. Objectif et périmètre

Le module KYC Standard permet à un utilisateur authentifié de déposer une pièce d’identité recto et un selfie, puis impose une validation manuelle avant toute création ou recharge de carte virtuelle. TchadPay agit comme plateforme technique/distributeur : le prestataire tiers émet les cartes et conserve les données de paiement sensibles.

Les états métier sont strictement `pending`, `approved` et `rejected`. L’inscription et la connexion restent possibles sans KYC. Seules les opérations réglementées par TchadPay — création et recharge — exigent un dossier serveur approuvé.

## 2. Architecture proposée

```text
Application Expo
  ├─ KycScreen : choix du document, caméra/galerie, selfie, statut
  ├─ AdminKycScreen : file de revue, consultation signée, décision
  └─ KycProvider : cache d’affichage ; jamais une autorité de sécurité
          │ HTTPS + session
          ▼
API tRPC / services serveur
  ├─ KycService : validation métier, transitions, idempotence
  ├─ DocumentService : validation binaire, antivirus, chiffrement, stockage privé
  ├─ KycReviewService : décision admin et audit transactionnel
  ├─ NotificationService : push et WhatsApp via adaptateurs
  └─ CardGuard : KYC approved avant appel au provider de cartes
          │
          ├─ MySQL/Drizzle : métadonnées, statuts, audit trail
          └─ Object storage privé : documents chiffrés, clés opaques, URLs signées
```

Règle centrale : le client peut afficher un état optimiste, mais aucun endpoint sensible ne fait confiance à `AsyncStorage`, à un statut envoyé par le mobile ou à une URL fournie par le navigateur. Le serveur relit toujours le dernier KYC depuis la base.

## 3. Modèle de données cible

### `users`

Le modèle existant est suffisant pour le socle : `id`, `openId`, `role`, identité de connexion et dates de suivi. Le rôle `admin` doit être attribué uniquement par une opération interne contrôlée, jamais par l’application mobile.

### `kyc_submissions`

Le modèle actuel est correct pour le MVP. En production, ajouter progressivement :

| Champ | Type | Rôle |
|---|---|---|
| `id` | BIGINT | Identifiant interne |
| `userId` | BIGINT | Propriétaire du dossier |
| `status` | enum | `pending`, `approved`, `rejected` |
| `documentType` | enum | `cni`, `passport`, `driving_license` |
| `idDocumentKey` | varchar | Clé opaque du blob privé, jamais URL publique |
| `selfieKey` | varchar | Clé opaque du blob privé |
| `idDocumentSha256` | char(64) | Empreinte pour déduplication/audit |
| `selfieSha256` | char(64) | Empreinte du selfie |
| `rejectionReason` | text | Motif affichable à l’utilisateur, sans secret interne |
| `submittedAt` | timestamp | Date de soumission |
| `reviewedAt` | timestamp nullable | Date de décision |
| `reviewedBy` | BIGINT nullable | Administrateur décideur |
| `expiresAt` | timestamp nullable | Expiration de la décision KYC |
| `createdAt`, `updatedAt` | timestamp | Traçabilité technique |

Contraintes recommandées : index `(userId, submittedAt)`, index `(status, submittedAt)`, et une règle métier empêchant plusieurs dossiers `pending` simultanés pour un même utilisateur.

### `kyc_audit_logs`

Conserver `submissionId`, `adminUserId`, `action`, `reason`, `createdAt`, et ajouter `requestId`, `ipHash`, `userAgentHash` et `metadataJson` si la politique de confidentialité l’autorise. Ne jamais enregistrer les images, le PAN, le CVV ou une URL signée dans l’audit.

Actions minimales : `submitted`, `viewed_document`, `approved`, `rejected`, `download_denied`, `retention_deleted`.

## 4. Flux métier

### Soumission utilisateur

1. L’utilisateur choisit le type de document.
2. L’application capture ou sélectionne deux images.
3. Le serveur authentifie l’utilisateur, valide taille, extension déclarée et signature binaire.
4. Le serveur nettoie les métadonnées EXIF, calcule SHA-256, lance l’analyse antivirus et écrit les blobs dans un bucket privé.
5. Une transaction crée `kyc_submissions` avec `pending` et les clés internes des deux blobs.
6. Le mobile affiche « en cours de vérification ».

### Revue admin

1. `adminPending` renvoie uniquement des métadonnées minimales.
2. Pour afficher une image, le serveur reçoit seulement `submissionId` et `kind` (`id` ou `selfie`), relit la clé en base et vérifie que le dossier existe.
3. Il journalise la consultation, puis crée une URL signée à durée courte, idéalement à usage unique.
4. La décision et l’audit sont écrits dans une transaction.
5. Le service de notification envoie push et WhatsApp de façon asynchrone et idempotente.

### Création/recharge de carte

`cards.create` et `cards.topUp` appellent `requireApprovedKyc(userId)` juste avant l’appel au provider. Une approbation affichée localement ne suffit jamais.

## 5. Contrats API

```text
GET    kyc.me
POST   kyc.uploadDocument       (protected, kind=id|selfie, contenu borné)
POST   kyc.submit                (protected, documentType + clés de blobs)
GET    kyc.adminPending          (admin, filtres status/date, pagination)
GET    kyc.adminDocumentUrl      (admin, submissionId + kind uniquement)
POST   kyc.adminReview           (admin, submissionId + approved|rejected + motif)
GET    kyc.adminAudit            (admin, historique paginé)
```

Les endpoints d’upload et de consultation doivent appliquer rate limiting, corrélation `requestId`, contrôle de session et journalisation sans contenu sensible.

## 6. Code critique recommandé

### Schéma Drizzle MVP

```ts
export const kycSubmissions = mysqlTable("kyc_submissions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  documentType: mysqlEnum("documentType", ["cni", "passport", "driving_license"]).notNull(),
  idDocumentKey: varchar("idDocumentKey", { length: 512 }).notNull(),
  selfieKey: varchar("selfieKey", { length: 512 }).notNull(),
  rejectionReason: text("rejectionReason"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  reviewedAt: timestamp("reviewedAt"),
  reviewedBy: int("reviewedBy"),
});
```

### Guard serveur réutilisable

```ts
export async function requireApprovedKyc(userId: number) {
  const submission = await getLatestKyc(userId);
  if (!submission || submission.status !== "approved") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "KYC_APPROVAL_REQUIRED",
    });
  }
  return submission;
}
```

Le guard doit être appelé côté serveur dans chaque mutation sensible, jamais uniquement dans `cards.tsx`.

### Consultation signée sans clé fournie par le client

La version sécurisée accepte seulement `submissionId` et `kind`, puis relit la clé en base :

```ts
adminDocumentUrl: adminProcedure
  .input(z.object({
    submissionId: z.number().int().positive(),
    kind: z.enum(["id", "selfie"]),
  }))
  .query(async ({ ctx, input }) => {
    const submission = await getKycSubmission(input.submissionId);
    if (!submission) throw new TRPCError({ code: "NOT_FOUND" });

    await addKycViewAudit(input.submissionId, ctx.user.id);
    const key = input.kind === "id"
      ? submission.idDocumentKey
      : submission.selfieKey;

    return { url: await storageGetSignedUrl(key, { expiresInSeconds: 60 }) };
  });
```

### Validation de document avant stockage

```ts
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

export function validateUpload(input: {
  bytes: Uint8Array;
  declaredType: string;
}) {
  if (!ALLOWED.has(input.declaredType)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "FORMAT_NON_AUTORISE" });
  }
  if (input.bytes.byteLength === 0 || input.bytes.byteLength > MAX_BYTES) {
    throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "DOCUMENT_TROP_VOLUMINEUX" });
  }

  // À compléter avec file-type ou une librairie équivalente côté serveur.
  // Le MIME envoyé par le client ne doit pas être considéré comme une preuve.
  assertMagicBytes(input.bytes, input.declaredType);
}
```

### Transition admin transactionnelle

```ts
export async function reviewKyc(input: ReviewInput) {
  const db = await getDbOrThrow();

  return db.transaction(async (tx) => {
    const row = await selectSubmissionForUpdate(tx, input.submissionId);
    if (!row) throw new Error("KYC_NOT_FOUND");
    if (row.status !== "pending") throw new Error("KYC_ALREADY_REVIEWED");
    if (input.status === "rejected" && input.reason.trim().length < 5) {
      throw new Error("REJECTION_REASON_REQUIRED");
    }

    await tx.update(kycSubmissions)
      .set({
        status: input.status,
        rejectionReason: input.status === "rejected" ? input.reason.trim() : null,
        reviewedAt: new Date(),
        reviewedBy: input.adminUserId,
      })
      .where(eq(kycSubmissions.id, input.submissionId));

    await tx.insert(kycAuditLogs).values({
      submissionId: input.submissionId,
      adminUserId: input.adminUserId,
      action: input.status,
      reason: input.reason?.trim(),
    });

    return { userId: row.userId, status: input.status };
  });
}
```

## 7. Recommandations de sécurité du stockage documentaire

1. **Bucket privé par défaut** : aucun objet KYC ne doit être servi par CDN public, URL permanente ou route statique.
2. **Clés opaques** : ne pas mettre le nom, téléphone ou numéro de pièce dans la clé. Utiliser `kyc/{userId}/{submissionId}/{randomId}` avec suffixe aléatoire.
3. **Chiffrement** : chiffrement au repos côté objet avec KMS si disponible, TLS en transit, rotation des clés et séparation des secrets de l’application.
4. **Accès minimal** : le serveur possède le droit d’écriture ; seuls les admins autorisés peuvent demander une URL signée. Le client mobile ne reçoit jamais la clé interne.
5. **Expiration courte** : URLs de lecture de 60 secondes maximum, sans cache public et avec `Content-Disposition: inline` uniquement si nécessaire.
6. **Validation contenu** : taille réelle, signature magique, décodage image, dimensions maximales, suppression EXIF/GPS, antivirus et rejet des fichiers polyglottes.
7. **Anti-abus** : rate limit par utilisateur/IP, quotas, taille totale par dossier et protection contre les soumissions concurrentes.
8. **Journalisation prudente** : journaliser qui, quoi, quand et pourquoi ; ne jamais journaliser le contenu, les tokens, les URLs signées ou les données biométriques.
9. **Rétention** : définir une durée légale documentée, supprimer les objets et métadonnées à expiration, et conserver uniquement un événement d’effacement.
10. **Sauvegardes** : sauvegardes chiffrées, accès séparé, tests de restauration, politique de suppression propagée aux sauvegardes selon les obligations applicables.
11. **Observabilité** : alertes sur consultations admin anormales, téléchargements répétés, échecs antivirus et changements de rôle admin.
12. **Protection opérationnelle** : MFA pour les admins, sessions courtes, rotation des secrets, séparation des environnements et interdiction des documents réels dans le preview.

## 8. Écart entre l’existant et la cible

Le dépôt possède maintenant les tables de base enrichies, les endpoints protégés, les URLs signées limitées à 60 secondes, la validation de signatures binaires, le ré-encodage sans métadonnées avec `sharp`, le scan ClamAV en refus fermé, les empreintes SHA-256, la vérification de propriété des clés et une revue transactionnelle idempotente. Les notifications FCM/APNs et WhatsApp ainsi que la politique de rétention automatisée restent à brancher avant l’utilisation de documents réels.
