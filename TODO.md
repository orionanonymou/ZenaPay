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

## Itération 2 — écrans et contrats ajoutés

- [x] Onboarding en 3 slides avec accès à la connexion et mode démo.
- [x] Connexion par numéro tchadien, vérification OTP simulée, complétion du profil et acceptation des CGU.
- [x] Packs et offres : liste, détail, choix Airtel/Moov, récapitulatif et confirmation d’achat simulée.
- [x] Centre d’aide : FAQ dépliable, contact WhatsApp simulé et formulaire de signalement.
- [x] Écrans techniques : maintenance, hors connexion, erreur de paiement, carte expirée et force update.
- [x] Contrats tRPC de démonstration pour cartes, devis de recharge, transactions, packs, tutoriels et support.

## À fournir pour la mise en production

- [ ] Configurer le provider OTP SMS et remplacer la vérification simulée par un challenge serveur limité dans le temps.
- [ ] Configurer les comptes marchands Airtel Money/Moov Money et le webhook signé idempotent.
- [ ] Configurer le provider de cartes virtuelles, le chiffrement/tokenisation PAN-CVV et le contrôle PIN/biométrie.
- [ ] Remplacer les fixtures tRPC par repositories Drizzle et migrer les tables métier.
- [ ] Activer Firebase Cloud Messaging, le numéro WhatsApp officiel et le monitoring des paiements.
