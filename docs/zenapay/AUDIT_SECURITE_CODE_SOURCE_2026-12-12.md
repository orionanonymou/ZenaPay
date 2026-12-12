# Audit de sécurité du code source ZenaPay

**Date :** 12 décembre 2026  
**Périmètre :** dépôt `/home/ubuntu/tchadpay`  
**Type :** audit statique du code, des migrations et de la configuration versionnée

## Conclusion de sécurité

Le projet possède plusieurs contrôles utiles : séparation `protectedProcedure`/`adminProcedure`, cookies admin protégés, hachage des PIN, stockage KYC privé prévu, analyse antivirus et ré-encodage des images. Le dépôt n’est pas prêt pour un pilote public tant que le proxy de stockage générique, le stockage web du PIN, le proxy de session mobile et les limites TOTP ne sont pas corrigés.

Les secrets runtime et les politiques effectivement déployées sur Supabase ne sont pas vérifiables depuis le dépôt. Aucun secret exploitable en clair n’a été trouvé dans les fichiers suivis inspectés.

## Synthèse des risques

| Priorité | Risque | Zone | Décision recommandée |
|---|---|---|---|
| Critique | Proxy de stockage accessible sans authentification ni contrôle de propriété | API / stockage | Bloquer avant tout pilote |
| Élevé | PIN récupérable dans `AsyncStorage` sur Web | Authentification | Bloquer pour un usage Web réel |
| Élevé | JWT mobile renvoyé avec une durée pouvant atteindre un an | Sessions | Corriger avant exposition large |
| Élevé | Absence de limitation des essais TOTP admin | Administration | Corriger avant activation admin en production |
| Élevé | Step-up consommable sous concurrence | Actions sensibles | Corriger et tester en concurrence |
| Élevé | Biométrie déclarée sans preuve serveur | Step-up | Reconcevoir ou retirer le statut biométrique |
| Élevé | Provider de cartes encore fictif utilisé par les mutations | Cartes / finance | Bloquer les mutations démo en production |
| Élevé | Reçu HTML non échappé | PDF / partage | Corriger avant partage externe |
| Élevé | Données KYC persistées localement dans le fallback de prévisualisation | KYC mobile | Interdire dans les builds distribués |
| Moyen | Énumération de comptes par `lookupPhone` | Authentification | Rendre la réponse indistinguable et limiter |
| Moyen | Recherche admin interpolée dans des filtres PostgREST | Administration | Échapper ou paramétrer les filtres |
| Moyen | Compte `blocked` non refusé par `protectedProcedure` | Autorisation | Refuser immédiatement les comptes bloqués |
| Moyen | Deep-link Android avec `host: "*"` | OAuth mobile | Restreindre l’hôte et valider le callback |
| Moyen | Modification du catalogue sans step-up additionnel | Administration | Ajouter ré-authentification et audit avant/après |
| Faible | Fixtures réalistes dans le parcours utilisateur | Intégrité des données | Isoler le mode démo et désactiver en release |

## Risques critiques et élevés

### 1. Proxy de stockage générique sans contrôle d’accès

**Preuve :** `server/_core/index.ts:22-23` monte le proxy avant tRPC. `server/_core/storageProxy.ts:4-42` accepte une clé depuis `/manus-storage/*`, demande une URL signée au service Forge puis redirige sans cookie, Bearer, rôle, propriétaire ou préfixe autorisé.

**Impact :** une clé d’objet connue ou devinée peut donner accès à un fichier privé. Cela peut contourner les protections tRPC et exposer des avatars, justificatifs KYC ou autres objets privés. La durée de la signature n’est pas imposée explicitement par ce proxy.

**Action :** supprimer ce proxy pour les objets privés ou le remplacer par des endpoints dédiés. Vérifier la session, la propriété et le type d’objet avant toute signature. Refuser les chemins ambigus, les traversées de répertoire et les encodages équivalents. Imposer une expiration courte.

### 2. PIN récupérable côté Web

**Preuve :** `lib/security.ts:6-35` stocke le PIN et l’état biométrique dans `AsyncStorage` sur Web. `app/auth/login.tsx:37` récupère ensuite le PIN après la biométrie et l’envoie à `auth.loginPin`.

**Impact :** une XSS, une extension compromise ou un accès au stockage de l’origine peut récupérer le PIN. La biométrie ne remplace pas le secret ; elle déverrouille sa récupération.

**Action :** ne jamais stocker un PIN récupérable sur Web. Utiliser WebAuthn/passkeys ou une session courte. Sur mobile, utiliser un secret non exportable du Keystore/Secure Enclave avec une vérification biométrique native.

### 3. JWT mobile et durée de session excessive

**Preuve :** `server/_core/oauth.ts:119-132` renvoie `app_session_id: sessionToken`. `server/_core/sdk.ts:153-169` signe des tokens avec une durée par défaut pouvant atteindre `ONE_YEAR_MS`.

**Impact :** une fuite de réponse, de stockage, de proxy ou de journal rend le jeton réutilisable pendant une longue période. La révocation serveur des sessions utilisateur n’est pas équivalente à celle des sessions admin.

**Action :** remplacer le renvoi direct du JWT par un échange court avec PKCE. Utiliser un refresh token rotatif stocké dans SecureStore. Ajouter `jti`, révocation, rotation et invalidation après changement de sécurité.

### 4. Absence de rate-limit TOTP admin

**Preuve :** `server/admin-auth.ts:40-46` vérifie le challenge et le code TOTP sans compteur ni verrouillage. `server/routers.ts:102-106` expose la vérification 2FA.

**Impact :** un challenge valide pendant sa fenêtre de dix minutes peut recevoir un grand nombre d’essais. Cela augmente le risque de prise de contrôle du compte administrateur.

**Action :** ajouter un compteur atomique par challenge, compte, IP et appareil. Ajouter backoff, verrouillage, invalidation du challenge, journalisation et limitation globale.

### 5. Course possible sur la consommation du step-up

**Preuve :** `server/step-up.ts:46-53` sélectionne un token non consommé puis effectue une mise à jour conditionnelle sans vérifier le nombre de lignes modifiées.

**Impact :** deux requêtes concurrentes peuvent utiliser logiquement le même step-up. Une seule validation PIN pourrait alors autoriser plusieurs opérations sensibles.

**Action :** effectuer une seule mise à jour atomique avec `consumed_at is null` et retourner l’identifiant consommé. Refuser si aucune ligne n’est retournée. Ajouter un test de concurrence.

### 6. Biométrie sans preuve vérifiable côté serveur

**Preuve :** `server/routers.ts:116` accepte `pin` ou `biometric`. `server/step-up.ts:28-36` exige toujours un PIN et enregistre seulement la méthode déclarée.

**Impact :** le journal peut afficher une authentification biométrique alors qu’aucune preuve biométrique n’a été vérifiée. Les politiques qui font confiance à cette valeur seraient trompeuses.

**Action :** séparer les flux et vérifier une attestation DeviceCheck/Play Integrity ou WebAuthn. Sinon retirer `biometric` du statut serveur et journaliser uniquement la preuve réellement contrôlée.

### 7. Mutations cartes et KYC non atomiques

**Preuve :** `server/routers.ts:169-186` appelle le provider avant l’insertion locale d’une carte. `server/routers.ts:210-228` fait de même pour une recharge. `server/routers.ts:276` enchaîne revue KYC, tier, audit et notification. `server/kyc-db.ts:101-105` sépare la mise à jour KYC et l’audit.

**Impact :** une panne après l’appel externe peut créer une carte ou une recharge sans enregistrement local. Les retries peuvent générer des doublons ou des divergences financières. Un KYC peut aussi avoir un statut, un tier et un audit désynchronisés.

**Action :** utiliser des clés d’idempotence, des états `pending/unknown`, une outbox et un worker de réconciliation. Encapsuler les écritures locales liées au KYC dans une transaction SQL/RPC.

### 8. Provider de cartes fictif actif dans les mutations

**Preuve :** `server/card-provider.ts:10-13` définit `demoCardProvider`, qui renvoie des identifiants `demo_*` et un numéro final fixe. `server/routers.ts:169-186` et `210-228` l’utilisent.

**Impact :** une configuration incorrecte peut présenter une émission ou une recharge comme une opération réelle alors qu’aucun émetteur ne l’a exécutée.

**Action :** bloquer toute mutation démo en production. Lever une erreur si aucun provider réel n’est configuré. Isoler les fixtures dans un routeur de démonstration explicitement marqué.

### 9. Reçu HTML non échappé

**Preuve :** `app/transaction.tsx:22-24` insère directement label, date, statut, référence et données marchand dans `receiptHtml` avant `Print.printToFileAsync` et `Print.printAsync`.

**Impact :** un champ contenant des balises HTML peut altérer le reçu ou injecter du contenu selon le moteur d’impression et de partage.

**Action :** échapper `&`, `<`, `>`, guillemets et apostrophes. Autoriser uniquement les champs attendus et tester des valeurs HTML, URL et attributs.

### 10. Données KYC locales dans le fallback de prévisualisation

**Preuve :** `lib/kyc-state.tsx:8-10,27-29,42-48,58-61` persiste les données KYC et les URI dans `AsyncStorage` lorsque `NODE_ENV !== production`. `lib/app-preferences.tsx:8` contient un profil réaliste prérempli.

**Impact :** une build de prévisualisation mal configurée peut conserver des justificatifs et données personnelles dans un stockage non sécurisé. Le fallback peut aussi afficher un état KYC non autoritatif.

**Action :** interdire le fallback avec données réelles dans les builds distribués. Utiliser des fixtures synthétiques explicitement activées. Purger les données après soumission et déconnexion.

## Risques moyens et faibles

- `server/routers.ts:55` expose `auth.lookupPhone` en public et renvoie `registered` ainsi qu’un nom partiel. Rendre la réponse indistinguable, limiter l’endpoint et ne retourner aucun nom avant preuve de possession du numéro.
- `server/kyc-db.ts:70-74`, `server/admin-cards.ts:15-29` et `server/admin-users.ts:14` construisent des filtres PostgREST par interpolation. Échapper la syntaxe ou remplacer par une recherche paramétrée.
- `server/_core/trpc.ts:13-28` vérifie la présence d’un utilisateur mais pas son statut `blocked`. Refuser les comptes bloqués dans le middleware et invalider leurs sessions.
- `app.config.ts:87-98` déclare un intent filter Android avec `host: "*"`. Restreindre les hôtes et valider strictement `issuer`, `state`, `code` et `redirect_uri`.
- `lib/_core/auth.ts:67-106` et `hooks/use-auth.ts:37-39` mettent l’identité Web dans `localStorage`. Réduire ce cache ou s’appuyer sur un cookie HttpOnly et un état mémoire.
- `app/admin/card-plans.tsx:16,23` et `server/routers.ts:136-140` permettent une modification du catalogue avec une simple session admin. Ajouter un step-up, un journal avant/après et une approbation renforcée.
- `lib/app-preferences.tsx:8`, `app/transaction.tsx:22-24` et `server/routers.ts:233-245` contiennent des fixtures réalistes. Les isoler derrière un mode démo et empêcher le partage de reçus non authentifiés.

## Contrôles déjà présents

- Les procédures tRPC distinguent les routes protégées et les routes admin.
- Les sessions admin utilisent des cookies HttpOnly et des tokens hashés.
- Les secrets TOTP admin sont chiffrés AES-GCM.
- Les PIN serveur sont hachés avec scrypt et comparés en temps constant.
- Les documents KYC sont soumis à des contrôles de taille et de type, ClamAV, Sharp et ré-encodage.
- Le bucket KYC est configuré comme privé dans les migrations inspectées.
- Les URLs KYC ont une durée courte dans les procédures dédiées.
- Les audits KYC et les triggers d’immutabilité des journaux existent dans le modèle actuel.

## Limites de l’audit

La valeur et la nature effective de `SUPABASE_KEY`, des clés JWT, de la clé de chiffrement TOTP et des secrets OTP ne sont pas visibles dans le dépôt. La configuration réellement déployée des politiques RLS, buckets, reverse proxy, TLS, CSP, WAF, journaux et provider de cartes n’a pas été exécutée dans cet audit.

Aucun test dynamique d’XSS, d’injection PostgREST, de devinette de clés, de concurrence step-up, de partage interapplications ou de compromission de session n’a été réalisé. Aucun APK, IPA ou build Web de production n’a été inspecté.

## Plan de remédiation proposé

1. Fermer ou protéger le proxy de stockage générique.
2. Supprimer le PIN récupérable sur Web et clarifier le modèle biométrique serveur.
3. Ajouter le rate-limit TOTP et corriger la consommation atomique du step-up.
4. Bloquer le provider démo en production et introduire idempotence/réconciliation.
5. Échapper le reçu HTML et purger les fallbacks KYC locaux des builds distribués.
6. Refuser les comptes bloqués, durcir `lookupPhone` et les filtres PostgREST.
7. Restreindre les deep-links et renforcer les changements sensibles du catalogue.
8. Réaliser ensuite un test dynamique avec environnement Supabase de test, compte admin de test et appareils Android/iOS.
