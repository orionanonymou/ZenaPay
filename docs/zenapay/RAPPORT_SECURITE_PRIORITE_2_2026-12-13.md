# Rapport de sécurité — Priorité 2

**Projet :** ZenaPay  
**Date :** 13 décembre 2026  
**Périmètre :** corrections ciblées après le traitement de la Priorité 1.

## Contrôles déjà en place et conservés

- Les numéros complets de carte et les CVV ne sont pas persistés dans `virtual_cards`; seules les données minimales nécessaires à l’affichage (`last4`, expiration et référence provider) sont conservées. Le provider réel devra toutefois confirmer ses propres garanties de chiffrement au repos.
- Les données de carte affichées côté application sont masquées par défaut et l’accès aux détails sensibles passe par un step-up.
- La double authentification admin TOTP est obligatoire dans le parcours de connexion admin; le secret TOTP est chiffré côté serveur.
- Les journaux admin, KYC et sécurité sont persistants et protégés contre les modifications par des triggers d’immutabilité.
- Les opérations cartes et transactions disposent déjà de clés d’idempotence et de contraintes d’unicité en base.
- Les sessions admin utilisent des cookies HttpOnly, SameSite, expiration et révocation serveur.
- Les entrées serveur sont validées par Zod et les opérations sensibles restent protégées par les procédures utilisateur/admin.

## Corrections ajoutées

### 0. Rate limiting distribué

Le limiteur mémoire a été remplacé par un compteur atomique Supabase exposé par la fonction `consume_rate_limit`. Les clés IP/appareil sont hachées avant stockage, les lignes sont verrouillées pendant l’incrément et le compteur est partagé entre les processus. En cas d’indisponibilité de Supabase, un limiteur local borné reste actif afin d’éviter un fonctionnement permissif.

La migration `20261213140000_rate_limit_bucket_retention.sql` active `pg_cron` et programme le job `zenapay-rate-limit-bucket-purge` chaque jour à 03:17 UTC. La fonction `purge_rate_limit_buckets` supprime les buckets inactifs depuis plus de huit jours, soit une marge d’un jour au-delà de la fenêtre maximale autorisée de sept jours. La fonction est `SECURITY DEFINER`, son `search_path` est fixé et son exécution est refusée aux rôles publics et authentifiés.

### 1. Step-up : preuve réellement vérifiée

Le serveur n’accepte plus `method: biometric` et ne peut plus enregistrer une biométrie comme preuve serveur sans attestation vérifiable. Le contrat tRPC accepte désormais uniquement le PIN vérifié par `server/step-up.ts`. La biométrie native peut encore déverrouiller localement l’interface et le PIN sécurisé de l’appareil, mais le serveur journalise uniquement la preuve PIN réellement contrôlée.

La migration `20261213120000_priority2_security_hardening.sql` normalise les anciennes lignes et impose `method = 'pin'` dans `step_up_tokens`.

### 2. Limitation persistante des essais TOTP admin

Le rate limiting distribué couvre également la procédure TOTP. En complément, chaque challenge admin persiste désormais `failed_attempts` et `locked_until` dans `admin_sessions`. Après cinq codes invalides, le challenge est verrouillé pendant quinze minutes. Le compteur est remis à zéro uniquement après validation réussie et le challenge est alors révoqué avant émission de la session active.

### 3. Idempotence obligatoire des opérations financières

Les clés d’idempotence sont maintenant obligatoires pour `cards.create` et `cards.topUp`. Le serveur ne génère plus de clé aléatoire lorsqu’elle est absente, ce qui évite qu’un retry réseau soit interprété comme une nouvelle création ou une nouvelle recharge. Les contraintes uniques existantes restent la protection finale en base.

### 4. Audit du catalogue admin

Toute création ou modification de plan est désormais journalisée avec l’état avant et après, l’administrateur, l’adresse IP et l’identifiant du plan. L’accès reste réservé à une session admin active avec 2FA validée.

### 5. Sessions utilisateur mobiles

Les connexions OTP et PIN émettent désormais une session opaque enregistrée dans `user_sessions`. L’access token a une durée de quinze minutes et le refresh token une durée de trente jours; seuls leurs hash SHA-256 sont persistés. Le refresh token est à usage unique : la RPC atomique `rotate_user_session` verrouille l’ancienne ligne, la révoque et crée la nouvelle session dans la même famille. Une seconde utilisation du token remplacé est donc refusée. Les sessions peuvent être révoquées individuellement par access token ou globalement par utilisateur, et la purge Supabase `zenapay-user-session-purge` s’exécute chaque jour à 03:47 UTC.

Sur le client natif, les deux tokens sont stockés exclusivement dans `expo-secure-store`. Le refresh token est envoyé au serveur via l’en-tête `x-refresh-token`, sans être écrit dans les journaux, AsyncStorage ou le code frontend. Le flux OAuth/cron JWT existant reste inchangé. Le changement d’appareil est conservé dans `device_id` et une rotation ne change pas de famille de session.

## Limites restantes

- L’appel externe au provider réel doit être finalisé avec une idempotence native, des états `pending/unknown`, une outbox et une réconciliation lorsque le contrat provider sera connu.
- La rotation, l’expiration et la révocation serveur des sessions OTP/PIN sont maintenant implémentées. La rotation dynamique sur un environnement Supabase de test, la réutilisation effective d’un refresh token, la révocation entre plusieurs appareils et le parcours réel sur appareils Android/iOS restent à exécuter avant déclaration de validation native complète.
- Le chiffrement au repos des documents KYC et des données provider doit être vérifié dans la configuration Supabase et auprès du provider réel, sans stocker de PAN/CVV dans ZenaPay.
- La fonction SQL `consume_rate_limit` et les tests de concurrence réels doivent être vérifiés sur un environnement Supabase de test dédié; la purge quotidienne est maintenant planifiée via `pg_cron`.

## Validations attendues après intégration

- `pnpm check`
- `pnpm test`
- `pnpm build`
- `git diff --check`

Les validations locales de cette passe sont réussies : TypeScript, build serveur, `pnpm test` (50 tests réussis) et `git diff --check`. La vérification Supabase confirme la présence de `user_sessions`, des RPC `rotate_user_session`/`purge_user_sessions` et du job `zenapay-user-session-purge`.


## 6. Récupération sécurisée du PIN — lot 4 — 14 décembre 2026

Le parcours de récupération utilise une table dédiée `pin_reset_challenges`, séparée des challenges OTP de connexion et d’inscription. Les codes sont générés aléatoirement et persistés uniquement sous forme de HMAC avec le secret OTP serveur. La durée de validité est de cinq minutes, le nombre d’essais est plafonné à cinq et le challenge est verrouillé après le dernier échec. Les comptes inexistants ou inactifs reçoivent une réponse générique.

La RPC `confirm_pin_reset` est `SECURITY DEFINER`, fixe son `search_path`, verrouille le challenge avec `FOR UPDATE`, remplace le hash scrypt du PIN, révoque les sessions mobiles encore actives et écrit les événements de sécurité sans exposer le PIN, le code OTP ou les tokens. Après confirmation, le serveur émet une nouvelle session mobile. La purge des challenges expirés, vérifiés ou verrouillés est planifiée quotidiennement par `pg_cron` à 04:17 UTC.

La migration `20261214150000_pin_reset_security.sql` a été appliquée et les objets Supabase ont été vérifiés : table, RPC, fonction de purge et job `zenapay-pin-reset-purge`. Le code conserve le modèle KYC strict `unverified`/`verified`, le stockage privé KYC, la rotation des sessions et les contrôles existants.

Les validations locales de ce lot sont réussies : TypeScript, 53 tests Vitest, build serveur et `git diff --check`. Restent à réaliser avant une déclaration de validation complète : essais dynamiques de concurrence et de révocation sur un environnement Supabase de test, parcours Android/iOS avec clavier et biométrie locale, et raccordement éventuel à un véritable fournisseur WhatsApp Business. Le transport OTP actuel ne constitue pas à lui seul une preuve d’intégration WhatsApp Business.
