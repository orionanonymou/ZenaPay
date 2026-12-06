# TODO — TchadPay MVP

## Dashboard et navigation

- [x] Le tableau de bord affiche le solde, la carte active, les actions « Recharger » et « Créer une carte », des raccourcis vers les tutoriels et l’historique, ainsi qu’une offre promotionnelle.
- [x] La navigation mobile expose les sections Accueil, Cartes, Tutoriels, Activité et Profil avec des libellés en français.

## Gestion des cartes

- [x] L’utilisateur peut consulter ses cartes virtuelles, distinguer une carte Standard d’une carte Express et voir son statut.
- [x] L’utilisateur peut choisir le type de carte, consulter le récapitulatif avec les frais de création 1 200 FCFA / 800 FCFA, puis simuler le paiement Airtel Money ou Moov Money.
- [x] Après confirmation simulée, une carte est affichée avec numéro masqué, date, CVV masqué et solde.
- [x] L’utilisateur peut afficher les informations sensibles avec un avertissement et un timer de 30 secondes, puis masquer ces informations.
- [x] L’utilisateur peut geler et dégeler la carte depuis sa fiche.

## Recharge

- [x] L’écran de recharge permet de choisir un montant rapide ou de saisir un montant personnalisé.
- [x] L’utilisateur peut sélectionner Airtel Money ou Moov Money.
- [x] Le récapitulatif affiche le montant, les frais de 3 % et le total avant confirmation.
- [x] Le prototype affiche une attente puis une confirmation de recharge réussie avec le nouveau solde de démonstration.

## Tutoriels, activité et support

- [x] Les tutoriels Snapchat+, Netflix, Spotify, Canva et Facebook Ads sont consultables depuis l’onglet Tutoriels.
- [x] L’historique affiche les opérations avec badges de statut et filtres Entrées / Sorties / Tout.
- [x] Le profil présente les réglages de sécurité, notifications, conditions, FAQ et un accès de support WhatsApp simulé.

## Architecture à poursuivre

- [ ] Remplacer l’authentification locale de démonstration par OTP SMS et acceptation des CGU persistée.
- [ ] Brancher les adapters Mobile Money, webhooks idempotents et provider de cartes virtuelles.
- [ ] Étendre `drizzle/schema.ts` avec les modèles métier et ajouter les procédures tRPC correspondantes.
- [ ] Ajouter le stockage sécurisé du PIN, biométrie, chiffrement des secrets et monitoring serveur.
