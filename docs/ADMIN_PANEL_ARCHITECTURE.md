# Architecture du Panel Admin Web — TchadPay

## 1. Décision d’architecture

Le Panel Admin sera ajouté dans le même projet TchadPay, sous l’espace de routes `/admin`, avec une interface Web responsive et un backend partagé. Cette approche évite de dupliquer les modèles métier, les guards, les journaux et les procédures KYC.

```text
Panel Admin Web /admin
  ├─ Authentification email + mot de passe
  ├─ Challenge 2FA obligatoire
  ├─ Shell admin : sidebar, topbar, notifications, profil
  ├─ Dashboard KPI et activités récentes
  ├─ KYC : file de revue prioritaire
  ├─ Utilisateurs
  ├─ Cartes virtuelles
  ├─ Transactions et exports
  ├─ Packs & offres
  ├─ Support
  ├─ Paramètres
  └─ Journal d’activité
          │
          ▼
API tRPC existante
  ├─ Auth admin + sessions courtes + 2FA
  ├─ RBAC et permissions par action
  ├─ Services KYC et stockage signé privé
  ├─ Repositories Drizzle paginés
  ├─ CardProvider / MobileMoneyProvider
  └─ Audit log transactionnel
```

Le frontend peut réutiliser Expo Router Web, TypeScript et NativeWind déjà présents dans le dépôt. Les composants spécifiques au back-office seront isolés dans `components/admin/`. Une extraction ultérieure vers une application React indépendante restera possible, car toutes les données passeront par les contrats tRPC.

## 2. Structure de navigation

### Sidebar principale

| Section | Route | Permissions principales |
|---|---|---|
| Vue d’ensemble | `/admin` | `dashboard.read` |
| KYC | `/admin/kyc` | `kyc.read`, `kyc.review` |
| Utilisateurs | `/admin/users` | `users.read`, `users.manage` |
| Cartes virtuelles | `/admin/cards` | `cards.read`, `cards.manage` |
| Transactions | `/admin/transactions` | `transactions.read`, `transactions.export` |
| Packs & offres | `/admin/packs` | `packs.read`, `packs.manage` |
| Support | `/admin/support` | `support.read`, `support.reply` |
| Paramètres | `/admin/settings` | `settings.read`, `settings.manage` |
| Journal d’activité | `/admin/audit` | `audit.read` |

La sidebar affiche un badge sur KYC lorsque des dossiers sont en attente. Les éléments non autorisés ne sont pas seulement masqués côté interface : chaque procédure est également protégée par un guard serveur.

### Routes d’authentification

- `/admin/login` : email et mot de passe.
- `/admin/2fa` : code TOTP ou challenge de récupération contrôlé.
- `/admin/forgot-password` : demande de réinitialisation limitée et journalisée.
- `/admin/reset-password` : changement de mot de passe avec token à usage unique.
- `/admin/profile` : profil, changement de mot de passe et gestion 2FA.

## 3. Shell et expérience utilisateur

Le shell admin utilise une sidebar fixe sur desktop, repliable sur tablette, et un tiroir de navigation sur mobile/tablette. La topbar présente le titre de la page, le nombre de KYC en attente, les notifications et le profil connecté.

Les pages de liste partagent un composant `AdminDataTable` avec recherche différée, filtres, tri serveur, pagination cursor-based, états de chargement et export. Les actions sensibles utilisent une confirmation explicite et un toast de résultat. Le design suit une palette sobre : bleu nuit, blanc, gris froid, orange pour les états en attente et rouge réservé aux erreurs/blocages.

## 4. Rôles et permissions

Le rôle n’est pas suffisant seul : les procédures utilisent des permissions explicites.

| Rôle | Portée recommandée |
|---|---|
| `super_admin` | toutes les permissions, gestion des admins et paramètres critiques |
| `compliance_admin` | KYC, utilisateurs, audit KYC |
| `operations_admin` | cartes, transactions et opérations quotidiennes |
| `support_admin` | utilisateurs en lecture, tickets et réponses |
| `finance_admin` | transactions, revenus, exports et paramètres de commission |
| `read_only` | lecture sans actions sensibles ni export par défaut |

Permissions minimales : `dashboard.read`, `kyc.read`, `kyc.review`, `kyc.document.view`, `users.read`, `users.manage`, `cards.read`, `cards.manage`, `transactions.read`, `transactions.export`, `packs.manage`, `support.reply`, `settings.manage`, `admins.manage`, `audit.read`.

Toute action d’approbation, de rejet, de blocage, de suppression, d’export ou de modification de configuration doit produire un audit avec `adminUserId`, permission utilisée, ressource, résultat, raison, request ID et horodatage.

## 5. Modules par ordre de priorité

### Phase 1 — Authentification et 2FA

Créer des sessions admin distinctes des sessions utilisateur, avec expiration courte, rotation après connexion, cookie `HttpOnly`, `Secure`, `SameSite=Strict`, protection CSRF et limitation des tentatives. La 2FA TOTP doit être activée avant l’accès à toute route admin sensible. Les codes de récupération doivent être hachés et affichés une seule fois.

### Phase 2 — KYC

Le module KYC est la première fonctionnalité métier. Il comprend :

- onglets `pending`, `approved`, `rejected` ;
- recherche par identifiant utilisateur et date ;
- filtres document/statut ;
- détail avec pièce et selfie via URLs signées de 60 secondes ;
- décision approuver/rejeter avec motif obligatoire ;
- historique des décisions et consultations ;
- verrouillage contre double revue ;
- notification push/WhatsApp après décision.

### Phase 3 — Dashboard

Le dashboard affiche les KPI issus de requêtes agrégées serveur : utilisateurs, KYC par statut, cartes créées, volume de recharge, revenus estimés et activités récentes. Les dates et la devise XAF doivent être explicites. Les graphiques ne doivent pas calculer de données financières sensibles côté navigateur.

### Phases 4 à 7

Les écrans utilisateurs, cartes, transactions, packs, support, paramètres et audit réutilisent le même shell, les mêmes tables paginées et le même système de permissions.

## 6. Endpoints Admin proposés

```text
POST admin.auth.login
POST admin.auth.verify2fa
POST admin.auth.logout
POST admin.auth.requestPasswordReset
POST admin.auth.resetPassword
POST admin.auth.enable2fa

GET  admin.dashboard.summary
GET  admin.dashboard.activity

GET  admin.kyc.list           { status, search, documentType, cursor, limit }
GET  admin.kyc.detail         { submissionId }
GET  admin.kyc.documentUrl    { submissionId, kind }
POST admin.kyc.review         { submissionId, status, reason, idempotencyKey }
GET  admin.kyc.audit          { submissionId, cursor, limit }

GET  admin.users.list         { search, status, cursor, limit, sort }
GET  admin.users.detail       { userId }
POST admin.users.block        { userId, reason }
POST admin.users.unblock      { userId, reason }
POST admin.users.delete       { userId, confirmation }

GET  admin.cards.list         { status, provider, userId, cursor, limit }
POST admin.cards.freeze       { cardId, reason }
POST admin.cards.unfreeze     { cardId, reason }

GET  admin.transactions.list  { type, status, dateFrom, dateTo, cursor, limit }
GET  admin.transactions.export { filters, format: csv|xlsx }

GET/POST/PATCH admin.packs...
GET/POST         admin.support...
GET/PATCH        admin.settings...
GET              admin.audit.list
```

Les endpoints `detail`, `documentUrl`, `review`, `export`, `block`, `delete`, `freeze`, `settings` et `admins` doivent être réservés aux permissions appropriées et soumis à audit.

## 7. Modèles de données à ajouter

Le modèle KYC existant est conservé. Le back-office nécessitera ensuite :

- `admin_users` ou extension contrôlée de `users` pour rôle, statut 2FA et dernier accès ;
- `admin_sessions` pour sessions, expiration, rotation et révocation ;
- `admin_totp_secrets` pour secret chiffré et statut d’activation ;
- `admin_recovery_codes` pour hashes de codes à usage unique ;
- `admin_audit_logs` pour les actions transverses ;
- `virtual_cards` pour providerCardId, statut, propriétaire et dates ;
- `wallet_transactions` pour recharge, frais, statut et référence idempotente ;
- `support_tickets` et `support_messages` ;
- `packs` et `pack_purchases` ;
- `app_settings` avec historique de modification pour les paramètres sensibles.

Les cartes et transactions ne doivent pas être reconstruites à partir des fixtures du mobile. Elles doivent venir de repositories Drizzle ou du provider tiers avec identifiants idempotents.

## 8. Principes de sécurité du back-office

- MFA obligatoire pour chaque compte admin.
- RBAC serveur, jamais uniquement dans la sidebar.
- Session admin séparée de la session utilisateur.
- Confirmation et justification pour les actions destructives.
- URLs KYC signées, privées et expirant rapidement.
- Aucun PAN/CVV complet dans le back-office ou les logs.
- Exports limités par permission, volume, période et expiration du lien.
- Audit immuable ou append-only pour les décisions et changements de configuration.
- Rate limiting, détection de brute force et alertes sur comportements anormaux.
- Requêtes paginées côté serveur ; pas de chargement complet en mémoire du navigateur.
- Journalisation sans mot de passe, secret TOTP, token, document ou URL signée.

## 9. Plan d’implémentation recommandé

1. Créer le shell `/admin`, le guard d’accès et les tables de session admin.
2. Ajouter login, challenge 2FA TOTP et permissions.
3. Remplacer l’écran KYC local par la liste serveur paginée et les URLs signées déjà sécurisées.
4. Ajouter la revue transactionnelle, la confirmation et l’audit.
5. Construire le dashboard agrégé.
6. Ajouter utilisateurs, cartes et transactions.
7. Ajouter exports, support, packs, paramètres et gestion des administrateurs.

Le premier checkpoint de développement doit livrer l’authentification admin, le shell et le module KYC serveur. Les autres modules ne doivent pas être construits autour de données fictives avant que ce socle de sécurité soit validé.
