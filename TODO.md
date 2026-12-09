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

- [x] Remplacer l’authentification locale de démonstration par un flux OTP serveur et persister l’acceptation des CGU dans Supabase.
- [x] Créer et appliquer le schéma PostgreSQL Supabase du projet `ZenaPay`, avec RLS activée, audit immuable et contraintes métier.
- [x] Basculer les utilisateurs et les challenges OTP vers Supabase ; `SUPABASE_KEY` reste strictement côté serveur.
- [x] Migrer les repositories KYC, cartes, transactions, utilisateurs admin et dashboard vers Supabase ; la compatibilité MySQL/Drizzle reste limitée aux modules non migrés.
- [x] Migrer les identifiants administrateur, le 2FA TOTP, les verrouillages et les sessions HttpOnly vers Supabase.
- [ ] Brancher les adapters Mobile Money, webhooks idempotents et provider de cartes virtuelles.
- [x] Ajouter le stockage serveur du PIN sous forme de hash, le verrouillage après erreurs et les jetons step-up à usage unique ; la biométrie actuelle déverrouille localement le PIN et l’attestation serveur reste à faire.

## Itération 2 — écrans et contrats ajoutés

- [x] Onboarding en 3 slides avec accès à la connexion et mode démo.
- [x] Connexion par numéro tchadien, vérification OTP simulée, complétion du profil et acceptation des CGU.
- [x] Packs et offres : liste, détail, choix Airtel/Moov, récapitulatif et confirmation d’achat simulés.
- [x] Centre d’aide : FAQ dépliable, contact WhatsApp simulé et formulaire de signalement.
- [x] Écrans techniques : maintenance, hors connexion, erreur de paiement, carte expirée et force update.
- [x] Contrats tRPC de démonstration pour cartes, devis de recharge, transactions, packs, tutoriels et support.

## À fournir pour la mise en production

- [ ] Configurer `OTP_HMAC_SECRET`, `OTP_SMS_URL` et `OTP_SMS_API_KEY` dans les secrets serveur, puis valider l’envoi réel OTP avec un provider SMS couvrant le Tchad.
- [ ] Configurer les comptes marchands Airtel Money/Moov Money et le webhook signé idempotent.
- [ ] Configurer le provider de cartes virtuelles, le chiffrement/tokenisation PAN-CVV et le contrôle PIN/biométrie.
- [ ] Remplacer les fixtures tRPC restantes par repositories Supabase et migrer les données métier existantes sans perte.
- [ ] Activer Firebase Cloud Messaging, le numéro WhatsApp officiel et le monitoring des paiements.

## KYC Standard — livré dans le prototype

- [x] L’utilisateur peut s’inscrire et se connecter sans KYC ; la création et la recharge de carte sont bloquées tant que le dernier dossier serveur n’est pas `approved`.
- [x] Le parcours demande une photo recto de CNI, passeport ou permis de conduire en dernier recours, ainsi qu’un selfie ; un dossier rejeté peut être resoumis avec son motif.
- [x] Les écrans utilisateur `/kyc` et admin `/admin/kyc` couvrent le dépôt, le statut, l’approbation et le rejet avec motif obligatoire.
- [x] Les documents sont envoyés par `kyc.uploadDocument` vers une clé privée ; l’admin obtient uniquement une URL signée à durée limitée.
- [x] Les procédures serveur et l’audit trail sont en place ; la migration officielle Drizzle `0001_kyc_submissions` et son snapshot/journal ont été générés.

## KYC — branchements production restants

- [ ] Remplacer l’adaptateur de démonstration de notifications par FCM/APNs et WhatsApp Business ; le contrat `server/kyc-notifications.ts` est en place.
- [x] Désactiver le fallback AsyncStorage KYC sans session lorsque `NODE_ENV=production`.
- [x] Ajouter la liste admin persistée avec filtres par statut, pagination et historique complet des audits.

## Cartes et recharges persistantes — livré

- [x] `cards.list` et `cards.my` lisent les cartes persistées depuis `virtual_cards`.
- [x] Les recharges sont persistées dans `card_transactions` avec montant, frais, opérateur, statut et identifiant provider.
- [x] La création et la recharge transmettent une clé d’idempotence au provider et dédupliquent les requêtes répétées côté base.
- [x] Le guard KYC et la vérification du statut actif de la carte sont appliqués avant toute recharge.
- [x] Le dashboard admin expose désormais les compteurs persistants de cartes et transactions.

## Connexion mobile aux données persistantes — livré

- [x] L’écran mobile Cartes charge les cartes depuis `cards.list` et utilise `cards.create` pour la création persistante.
- [x] Le parcours Recharge utilise `cards.topUp` avec clé d’idempotence et affiche l’état provider en attente.
- [x] La fiche d’une carte affiche ses recharges persistées via `cards.transactions`.
- [x] L’écran Activité remplace les fixtures par `cards.transactions`, avec filtres Entrées/Sorties et affichage des statuts.

## Panel Admin — cartes virtuelles — livré

- [x] Liste admin serveur avec recherche, filtres par statut/provider/utilisateur et pagination cursor-based.
- [x] Détail carte masqué : quatre derniers chiffres, statut, solde, référence provider masquée et historique des recharges.
- [x] Chaque consultation admin d’une carte est enregistrée dans `admin_audit_logs`.
- [x] Navigation responsive `/admin/cards` activée dans le sidebar du Panel Admin.

## Spécification sécurité fournie — à adapter à TchadPay

- [x] Valider et normaliser strictement les numéros tchadiens `+235XXXXXXXX`, y compris `00235` ; le contrôle des plages opérateurs reste à confirmer avec le provider SMS.
- [x] Ajouter un rate limiting backend pour OTP par téléphone, adresse IP et `device_id`, avec cooldown progressif et protection de base contre le SMS pumping.
- [ ] Évaluer l’attestation Play Integrity / App Attest avant l’envoi d’OTP dans la version production.
- [x] Étendre les contrôles d’accès serveur/Supabase afin que les utilisateurs ne puissent jamais modifier directement le statut KYC, le solde ou le statut d’une carte.
- [x] Implémenter OTP à code aléatoire, HMAC serveur, expiration courte, maximum de tentatives et invalidation après usage ; ne jamais journaliser l’OTP en clair.
- [x] Ajouter le step-up PIN/biométrie avant création de carte, recharge et révélation des données sensibles ; la biométrie serveur Play Integrity/App Attest reste à évaluer.
- [x] Définir un plafond par recharge, journalier et mensuel, et bloquer les séquences de recharges échouées caractéristiques du card testing ; les plafonds métier du provider réel restent à aligner.
- [ ] Étendre l’audit immuable aux événements provider ; les gels/dégels de carte, créations, recharges, changements KYC, événements OTP et rate limits sont maintenant journalisés.
- [x] Documenter les secrets exclusivement côté serveur dans `.env.example`, sans clé provider dans le client mobile.
- [x] Produire la checklist de déploiement ; les tests de sécurité/rate limiting avec les prestataires restent à exécuter.

## OTP serveur — livré

- [x] Les numéros sont normalisés vers `+235XXXXXXXX` et les formats hors Tchad sont rejetés.
- [x] Les codes OTP sont aléatoires sur 6 chiffres et seul leur HMAC-SHA256 est stocké en base.
- [x] Les challenges expirent après 5 minutes, sont à usage unique et sont verrouillés après 3 tentatives invalides.
- [x] Le rate limiting serveur applique 3 demandes par heure, 5 par 24 heures, un cooldown d’une minute et un plafond par IP.
- [x] Après vérification, un utilisateur OTP est créé ou mis à jour et reçoit le cookie de session HttpOnly existant.
- [x] Aucun OTP n’est renvoyé dans la réponse HTTP ni écrit dans les logs.

## Niveaux KYC, badges et catalogue de cartes — lot en cours

- [x] Ajouter les niveaux stricts `unverified`, `standard` et `advanced`, le badge renvoyé par `kyc.me` et les contrôles d’émission Express/Standard côté tRPC.
- [x] Ajouter les colonnes de justificatifs avancés, le bucket privé `kyc-documents` et les URLs signées courtes côté serveur.
- [x] Ajouter les contraintes SQL empêchant Express sans Standard/Avancé et Standard sans Avancé.
- [x] Ajouter le catalogue Supabase `card_plans` avec les offres Express 1 mois et Standard 3 mois, leurs frais et plafonds ; les données sont appliquées dans le projet `ZenaPay`.
- [x] Persister `card_plan_id` sur les cartes et afficher les offres actives sur l’écran mobile Cartes.
- [x] Ajouter l’écran mobile de dépôt des deux justificatifs avancés et la soumission serveur dans un bucket privé.
- [x] Ajouter l’écran admin de gestion éditable des plans Express et Standard, protégé par la session admin renforcée.
- [x] Brancher les visuels Express/Standard comme arrière-plan atténué sans utiliser les données imprimées de référence ; les informations affichées restent dynamiques et masquées par défaut.

> Le projet Supabase `ZenaPay` est désormais la base cible. Les repositories métier, l’authentification OTP et l’administration utilisent Supabase ; les derniers chantiers sont les intégrations de production, la suppression des fixtures mobiles et le durcissement PIN/biométrie.
