# Intégrations production restantes

Les parcours d’interface et les contrats tRPC principaux sont maintenant présents dans le prototype. Les providers réels ne sont pas activés, car ils nécessitent les comptes marchands et clés privées de TchadPay.

## Authentification OTP

Remplacer le formulaire de démonstration par un provider SMS compatible Tchad. Le contrat attendu est `POST /auth/otp/request` puis `POST /auth/otp/verify`, avec limitation de fréquence, expiration courte, nombre maximal d’essais et journalisation sans stocker le code en clair.

## Mobile Money

Brancher Airtel Money et Moov Money derrière un adapter commun. Le devis doit calculer la commission de 3 %, créer une référence idempotente, initier le paiement et attendre un webhook signé. Le mobile ne doit afficher la réussite qu’après confirmation serveur.

## Cartes virtuelles

Brancher le provider de cartes retenu derrière `createCard`, `freezeCard`, `unfreezeCard`, `getCardStatus` et `getSecureDetails`. Les numéros complets et CVV doivent rester chiffrés côté serveur ou tokenisés par le provider ; le mobile ne doit recevoir les données sensibles que pour une session temporaire protégée par PIN/biométrie.

## Persistance

Le starter utilise la base gérée du projet et le schéma utilisateur fourni. Les tables métier à migrer sont `virtual_cards`, `wallet_transactions`, `mobile_money_payments`, `packs`, `tutorials`, `support_tickets` et `user_preferences`. Les resolvers actuels renvoient des fixtures pour permettre le preview et doivent être remplacés par ces repositories.

## Notifications et support

Configurer Firebase Cloud Messaging côté mobile et les notifications de confirmation côté serveur. Remplacer l’alerte WhatsApp par le numéro officiel validé et conserver le formulaire de signalement comme fallback avec un SLA visible.
