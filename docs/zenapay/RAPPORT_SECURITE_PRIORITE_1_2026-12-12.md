# Rapport de sécurité — Priorité 1

**Projet :** ZenaPay  
**Date :** 12 décembre 2026  
**Périmètre :** revue statique du code source et des contrôles applicatifs. Les secrets, valeurs d’environnement et identifiants privés ne sont pas reproduits dans ce document.

## Synthèse

La Priorité 1 a été traitée point par point. Les contrôles déjà présents ont été conservés. Les corrections de ce lot portent notamment sur les recherches PostgREST construites avec `.or()`, l’énumération de comptes via `auth.lookupPhone` et le stockage récupérable du PIN dans la version Web.

Cette revue ne constitue pas une homologation de production : la configuration réelle Supabase/RLS, le reverse proxy, le WAF, les builds natifs et un provider de cartes réel doivent encore être vérifiés dans leurs environnements respectifs.

## Contrôles déjà en place

1. **Secrets frontend :** aucune clé provider, clé privée ou credential serveur n’est utilisé dans les écrans mobiles ou admin. Les appels sensibles passent par le backend.
2. **Fichiers secrets :** `.gitignore` exclut `.env` et `.env.*`, avec seule exception `.env.example`. L’inventaire Git ne révèle pas de clé privée ou de fichier de credentials suivi.
3. **Hash des mots de passe et PIN serveur :** le code existant utilise scrypt avec sel et comparaison en temps constant pour les secrets serveur.
4. **Authentification et RBAC :** les procédures protégées vérifient la session et le statut `active`; les procédures admin et les contrôles `aal2` sont séparés des procédures utilisateur.
5. **IDOR :** les accès KYC, cartes, transactions, documents privés et step-up sont bornés par l’utilisateur courant ou par le rôle admin autorisé. Les mutations de carte vérifient également le KYC `verified`.
6. **SQL/PostgREST :** les accès passent par Supabase/ORM et des filtres structurés; les identifiants numériques sont validés et les lectures sont limitées/paginées.
7. **XSS :** le reçu HTML échappe les valeurs affichées; les entrées KYC et documents sont validées, limitées, scannées et ré-encodées côté serveur.
8. **CORS :** les origines autorisées sont explicites; aucune origine `*` n’est acceptée en production.
9. **Rate limiting :** un limiteur couvre le login PIN, OTP, login/2FA admin, upload/soumission KYC, création de carte et recharge. Il est actuellement en mémoire et donc limité à un seul processus.
10. **Webhooks :** la route provider vérifie HMAC, fenêtre temporelle et liste d’IP optionnelle, avec limite de taille; aucun événement financier n’est traité sans adaptateur provider réel configuré.

## Ajouts et corrections de ce lot

### Filtres PostgREST

Une fonction `safeSearch` a été ajoutée dans `server/postgrest.ts`. Elle limite la longueur, conserve uniquement les caractères nécessaires aux recherches textuelles et retire la syntaxe de filtre (`%`, parenthèses, virgules, points et caractères de contrôle). Elle est utilisée dans `server/admin-users.ts`, `server/admin-cards.ts` et `server/kyc-db.ts`. Un test ciblé couvre les recherches téléphoniques/textuelles et les valeurs composées uniquement de syntaxe.

### Énumération de comptes

`auth.lookupPhone` est désormais limité par adresse IP et téléphone normalisé, ne sélectionne plus que l’identifiant nécessaire et ne renvoie plus de prénom partiel. La réponse reste limitée à un indicateur `registered`, nécessaire au parcours de connexion, sans divulgation de donnée personnelle.

### PIN sur Web

Le PIN ne doit plus être stocké en clair dans `AsyncStorage` sur Web. `lib/security.ts` ne persiste et ne relit désormais aucune valeur PIN sur Web; le stockage natif reste délégué à `SecureStore` avec `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. La vérification fonctionnelle du PIN reste serveur via la mutation protégée de définition et l’endpoint de connexion; la biométrie reste explicitement locale et indisponible sur Web.

## Limites et actions restantes

- Remplacer le rate limiting mémoire par un mécanisme distribué/persistant avant déploiement multi-processus, notamment pour le TOTP admin.
- Raccorder et tester un provider de cartes réel; le provider de démonstration est bloqué.
- Vérifier dynamiquement les règles RLS Supabase, le reverse proxy et la liste d’origines dans chaque environnement.
- Effectuer les tests natifs Android/iOS et les tests d’acceptation du parcours KYC/cartes/recharge.
- Poursuivre les points de Priorité 2 et 3 après validation de ce lot.

## Validations

- `pnpm check` : réussi.
- Tests ciblés Vitest (PostgREST, CORS, OTP) : 29 tests réussis.
- Les validations globales `pnpm test`, `pnpm build` et `git diff --check` doivent être relancées après l’intégration complète du lot.
