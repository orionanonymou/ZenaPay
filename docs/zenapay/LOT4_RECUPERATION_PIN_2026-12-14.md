# Lot 4 — Récupération sécurisée du code PIN

**Projet :** ZenaPay  
**Date :** 14 décembre 2026  
**Statut :** implémenté côté code et migration Supabase appliquée

## Fonctionnalités livrées

Le parcours mobile `/auth/pin-reset` demande le numéro tchadien au format `+235`, envoie un OTP séparé du parcours de connexion/inscription, puis permet de saisir l’OTP, un nouveau PIN à quatre chiffres et sa confirmation. L’écran est bilingue français/arabe, adapte la direction RTL/LTR et conserve les numéros, OTP et PIN en LTR. Le renvoi est protégé par un minuteur d’une minute.

Le serveur utilise un challenge dédié `pin_reset_challenges`. Le code OTP n’est jamais stocké en clair : seul son HMAC est persisté. Le challenge expire après cinq minutes, accepte au maximum cinq tentatives et est verrouillé après le cinquième échec. Les comptes inexistants ou inactifs reçoivent une réponse générique afin de limiter l’énumération des comptes, tandis que les événements de sécurité sont journalisés sans secret ni PIN.

La confirmation passe par la RPC PostgreSQL `confirm_pin_reset`, qui verrouille le challenge avec `FOR UPDATE`, vérifie son état et son expiration, remplace le hash scrypt du PIN, marque le challenge comme vérifié, révoque les sessions mobiles existantes et journalise le succès. Une nouvelle session mobile est ensuite émise côté serveur. La purge des challenges anciens est planifiée quotidiennement par `pg_cron` à 04:17 UTC.

## Validation effectuée

- Migration `20261214150000_pin_reset_security.sql` appliquée au projet Supabase ZenaPay.
- Table `pin_reset_challenges`, RPC `confirm_pin_reset`, fonction de purge et job `zenapay-pin-reset-purge` vérifiés dans Supabase.
- TypeScript : réussi.
- Tests Vitest : 53 tests réussis, dont les contrats ciblés du reset PIN.
- Build serveur : réussi.
- `git diff --check` : réussi.

## Limites restantes

La validation native Android/iOS du clavier, de la biométrie locale, des safe areas et du parcours complet reste à effectuer sur appareils ou émulateurs. Le transport configuré est celui du fournisseur OTP existant ; une intégration WhatsApp Business réelle et testée n’est pas déclarée livrée. Les tests dynamiques de concurrence et de révocation sur un environnement Supabase de test contrôlé restent recommandés avant ouverture pilote.

Le retour haptique est désactivé conformément à la demande. Le modèle KYC reste strictement limité à `unverified` et `verified` ; ce lot ne modifie pas les règles KYC, cartes, administration ou stockage privé des justificatifs.
