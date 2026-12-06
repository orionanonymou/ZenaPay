# Plan d’implémentation — TchadPay

## Positionnement

TchadPay est un compagnon de paiement mobile pour les utilisateurs tchadiens qui veulent créer, recharger et utiliser une carte virtuelle pour leurs abonnements internationaux. Le MVP présenté ici est un prototype navigable : il rend visibles les parcours et les règles métier avant branchement des opérateurs Mobile Money et du fournisseur de cartes.

## Contraintes et choix techniques

Le starter Mobile Dev de webdev impose Expo Router, React Native, TypeScript et NativeWind, avec un serveur Express/tRPC et Drizzle. Ce choix remplace Flutter/NestJS/PostgreSQL recommandés dans le brief, car il permet de livrer Android, iOS et Web depuis le projet géré. Le modèle de domaine reste portable vers un backend NestJS/Laravel et une base PostgreSQL si une migration est décidée.

- **Mobile** : Expo Router + React Native + TypeScript, portrait, navigation par onglets.
- **Backend cible** : Express/tRPC fourni par le starter, puis services dédiés `auth`, `wallet`, `cards`, `payments`, `tutorials`, `support`.
- **Données cible** : tables `users`, `virtual_cards`, `wallet_transactions`, `mobile_money_payments`, `packs`, `tutorials`, `support_tickets`, `user_preferences`.
- **Paiement** : adapter Mobile Money abstrait, avec Airtel Money et Moov Money comme providers ; confirmation par webhook idempotent.
- **Cartes** : adapter de provider virtuel ; les PAN/CVV ne sont jamais persistés en clair dans l’application mobile.
- **Sécurité** : OTP, PIN/biométrie en extension, chiffrement au repos côté serveur, affichage complet temporaire avec timer et journalisation des actions sensibles.

## Direction de design

### Mouvement

**FinTech sahélienne premium** : une interface lumineuse, calme et rassurante, avec une grande carte bleu nuit comme objet central et des accents orange inspirés des couchers de soleil du Sahel.

### Principes

1. Compréhension immédiate : un intitulé, une valeur, une prochaine action.
2. Confiance visible : frais explicités, confirmations lisibles, statuts et microcopie rassurante.
3. Mobile-first : surfaces tactiles larges, rythme vertical, usage à une main.
4. Progression guidée : chaque opération critique est découpée en étapes courtes.

### Palette

- **Bleu nuit `#0B1736`** : confiance, protection, profondeur de la carte.
- **Bleu électrique `#1746A2`** : actions primaires et états actifs.
- **Orange TchadPay `#F4A340`** : énergie, mouvement, CTA secondaires et promotions.
- **Fond brume `#F6F8FC`** : lisibilité et contraste avec la carte.
- **Vert confirmation `#1E9E74`** : opération finalisée.

### Paradigme de layout

Un tableau de bord en flux vertical, avec une carte financière pleine largeur en haut, des actions rapides en pastilles et des blocs éditoriaux compacts. Les écrans secondaires utilisent une barre de retour, un titre de section unique et des cartes empilées plutôt qu’une grille dense.

### Signatures

- Un petit motif de quatre points orange/bleu dans le logo et les cartes.
- Des badges de statut en forme de pilule, toujours accompagnés d’un libellé.
- Une barre d’action persistante ou clairement positionnée en bas des parcours de paiement.

### Interaction et animation

Les pressions utilisent un léger retour haptique via le composant `HapticTab`. Les actions de paiement affichent un état de progression, puis une confirmation pleine largeur. L’affichage des informations sensibles est réversible et expire automatiquement après 30 secondes.

### Typographie et voix

La hiérarchie utilise la police système sans-serif : titre 28/32 en gras, titres de section 18/24, valeur financière 30/36, corps 14/20. La voix est directe, respectueuse et rassurante. Exemples : « Votre argent, vos règles. » et « Les frais sont affichés avant chaque confirmation. »

### Marque

Le wordmark associe une forme de carte arrondie à quatre points en mouvement, suivie de « TchadPay » en graisse forte. Essence : **la carte virtuelle simple et fiable pour payer en ligne depuis le Tchad**. Personnalité : claire, protectrice, accessible.

## Structure du projet

```text
app/
  (tabs)/
    index.tsx       # Dashboard
    cards.tsx       # Mes cartes, création, recharge, détails sécurisés
    tutorials.tsx   # Guides d’abonnement
    history.tsx     # Historique et filtres
    profile.tsx     # Profil, sécurité et support
components/
  tchadpay-ui.tsx  # primitives de marque et composants métier
lib/
  tchadpay-data.ts  # types et fixtures du prototype
server/             # API Express/tRPC du starter, à compléter par domaine
drizzle/
  schema.ts         # schéma auth fourni, à étendre aux modèles métier
plan.md
TODO.md
```

## Modèles de données

- `User`: `id`, `phone`, `name`, `acceptedTermsAt`, `pinEnabled`, `biometricEnabled`, `createdAt`.
- `VirtualCard`: `id`, `userId`, `type`, `brand`, `last4`, `maskedNumber`, `expiryMonth`, `expiryYear`, `status`, `balance`, `providerCardId`, `createdAt`.
- `WalletTransaction`: `id`, `userId`, `cardId`, `type`, `amount`, `fee`, `currency`, `status`, `label`, `createdAt`.
- `MobileMoneyPayment`: `id`, `transactionId`, `operator`, `phone`, `providerReference`, `status`, `rawWebhookHash`, `createdAt`.
- `Pack`: `id`, `name`, `price`, `description`, `includedCardType`, `supportDays`, `tutorialIds`, `active`.
- `Tutorial`: `id`, `slug`, `title`, `service`, `duration`, `steps`, `videoUrl`, `published`.

## Endpoints principaux

```text
POST   /auth/otp/request
POST   /auth/otp/verify
GET    /me
PATCH  /me
GET    /cards
POST   /cards/quote
POST   /cards
GET    /cards/:id/secure-details
POST   /cards/:id/freeze
POST   /cards/:id/unfreeze
POST   /cards/:id/topups/quote
POST   /cards/:id/topups
GET    /transactions?type=&from=&to=
GET    /tutorials
GET    /tutorials/:slug
GET    /packs
POST   /packs/:id/purchase
POST   /payments/mobile-money/webhook
GET    /support/faq
POST   /support/tickets
```

## Logique de paiement Mobile Money

1. Le mobile demande un devis au backend avec `cardId`, `amount` et `operator`.
2. Le backend calcule `fee = amount * 0.03`, verrouille le devis pendant quelques minutes et crée une intention idempotente.
3. Le provider est appelé avec une référence interne non devinable.
4. Le mobile affiche l’attente et n’interprète jamais seul le succès.
5. Le webhook vérifie la signature, rejoue sans effet si la référence est déjà finalisée, crédite la carte et écrit la transaction.
6. Le mobile rafraîchit le statut et affiche le reçu seulement après confirmation serveur.

## MVP à brancher ensuite

Le prototype priorise le dashboard, la carte, la recharge, l’historique, les tutoriels et le profil. En production, les premières intégrations à ajouter sont l’OTP réel, le provider Mobile Money compatible Tchad, le provider de cartes, les webhooks signés, la base de données métier et le support WhatsApp. Les prix affichés sont ceux du brief : création Standard 1 200 FCFA, Express 800 FCFA, commission de recharge 3 %, pack Snapchat+ Facile 3 000 FCFA.

## Parcours ajoutés dans la seconde itération

Les routes `/onboarding`, `/auth/login`, `/auth/otp` et `/auth/profile` couvrent les trois slides de découverte, le numéro tchadien, la vérification OTP simulée, la complétion du profil et l’acceptation des CGU. Les routes `/packs` et `/support` couvrent les offres Snapchat+ Facile, Starter international et Creator Ads, le choix opérateur, l’achat simulé, la FAQ dépliable, le formulaire de signalement et le support WhatsApp. La route `/technical` porte les états maintenance, hors connexion, paiement non confirmé, carte expirée et force update.

Les procédures tRPC `cards`, `wallet`, `packs`, `tutorials` et `support` exposent les contrats nécessaires au branchement de la persistance et des providers. Elles renvoient volontairement des fixtures dans le preview courant ; le détail des remplacements production est documenté dans `PRODUCTION_INTEGRATIONS.md`.
