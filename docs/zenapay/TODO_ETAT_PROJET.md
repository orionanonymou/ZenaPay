# État du projet ZenaPay — 10 décembre 2026

## Travaux réalisés

- Authentification par téléphone avec reconnaissance des clients existants.
- Parcours OTP pour les nouveaux numéros.
- PIN serveur avec vérification de l’ancien PIN avant modification.
- Biométrie locale pour le déverrouillage et les actions sensibles.
- Module KYC avec deux états stricts : `unverified` et `verified`.
- Stockage privé des justificatifs avancés dans Supabase Storage.
- URLs signées courtes générées côté serveur après contrôle admin.
- Catalogue limité aux cartes Express 1 mois et Standard 3 mois.
- Contraintes backend et SQL : un compte `unverified` ne peut ni créer ni recharger une carte.
- Migration Supabase `preferred_locale` limitée à `fr` et `ar`.
- Descriptions `description_fr` et `description_ar` dans `card_plans`.
- Direction LTR/RTL et persistance de la langue.
- Traduction des écrans principaux, secondaires, notifications et transaction.
- Traduction bilingue FR/AR de l’écran Activité : filtres, compteurs, états, aides et libellés de transactions.
- Traduction bilingue FR/AR de l’écran Profil : sécurité, KYC, préférences, packs, support, déconnexion et pied de page.
- Traduction bilingue FR/AR du dashboard admin et des écrans admin Utilisateurs et Cartes, avec conservation des statuts et identifiants internes.
- Traduction bilingue FR/AR de la connexion admin et du catalogue admin, avec libellés de sécurité, durées et champs FCFA localisés.
- FAQ du support affichée en français ou en arabe selon la locale active.
- Vérification visuelle web en français et en arabe sur Accueil, Profil, Langue, Activité et Cartes, avec contrôle de l’ordre RTL et de la lisibilité des montants FCFA, OTP potentiels et numéros masqués.
- Correction des libellés restés français sur l’accueil et la liste Cartes après basculement en arabe.
- Localisation FR/AR de l’écran de connexion utilisateur, de ses alertes, de son parcours PIN et de son accès biométrique.
- Sélection de la langue du payload OTP selon la préférence locale.
- Tests : TypeScript, Vitest, build et vérification des migrations Supabase.

## Dernier point de développement atteint

Le dernier lot traduit aussi la connexion admin, le catalogue admin et les FAQ du support. Les tests TypeScript, Vitest, le build serveur et `git diff --check` passent. Les descriptions arabes des plans ont été corrigées en base dans la migration `seed_arabic_card_plan_descriptions`.

## TODO technique restant

1. Poursuivre l’audit des textes français codés en dur dans les écrans secondaires et le panel admin.
2. La connexion admin et la redirection d’un accès direct non authentifié vers `/admin/login` ont été vérifiées sur le preview Web, y compris avec la locale arabe persistée. La validation des vues protégées avec une session admin interactive et sur appareils Android/iOS reste nécessaire.
3. Ajouter des clés de traduction partagées plutôt que des appels `useT` isolés lorsque le volume augmentera.
4. Les tests automatisés du changement de locale, du rendu des descriptions bilingues des plans et des libellés KYC binaires sont livrés dans `tests/localization.test.ts`; une validation visuelle native reste nécessaire.
5. Tester visuellement le RTL sur Android et iOS avec les champs téléphone, OTP, PIN, FCFA et cartes masquées ; le contrôle web des écrans utilisateurs principaux est réalisé.
6. Raccorder un véritable fournisseur WhatsApp Business ou une Edge Function testée ; le payload template actuel ne constitue pas cette intégration.
7. Raccorder et tester le fournisseur de cartes tiers réel avant toute annonce de mise en production.
8. Effectuer une revue de sécurité avant ouverture pilote : secrets, stockage, journaux, limites et reprise d’incident.
9. Préparer les tests d’acceptation du parcours complet : nouveau client, client existant, KYC rejeté, KYC approuvé, Express, Standard et recharge.

## Documents produits

- Cahier des charges ZenaPay.
- Business plan ZenaPay.
- Business Model Canvas ZenaPay.
- Diagrammes d’architecture, d’authentification, de KYC et de contrôles de sécurité.

Les documents utilisent Times New Roman 14 pt, interligne 1,5, texte justifié et une structure inspirée des sommaires fournis.

## Audit multilingue et visuel — 11 décembre 2026

### Écrans contrôlés

- Onglets utilisateur : Accueil, Cartes, Activité, Profil et Tutoriels.
- Préférences et services : Langue, Profil, Support, Notifications, Packs, Sécurité et écrans techniques.
- Authentification et onboarding : connexion téléphone/PIN, OTP, complément de profil et parcours KYC.
- Transactions : détail d’opération, affichage des montants entrants/sortants, références et actions PDF.
- Administration : connexion, 2FA et revue KYC ; les écrans Dashboard, Utilisateurs, Cartes et Catalogue avaient déjà été contrôlés dans le lot précédent.

### Défauts corrigés pendant l’audit

- Tutoriels : traduction FR/AR des titres, descriptions, étapes, appels à l’aide et bouton d’accès aux cartes ; les descriptions arabes sont séparées des données de démonstration françaises.
- 2FA admin : traduction FR/AR complète et champ de code conservé en direction LTR pour garantir la lisibilité des six chiffres.
- KYC utilisateur : traduction des libellés civils, adresses, documents, choix de genre/statut matrimonial, alertes, prises de vue, statuts et boutons ; les valeurs internes restent inchangées.
- Packs : traduction des titres d’état, récapitulatif, total, paiement, contenus des offres et messages de confirmation.
- Détail d’opération : traduction des libellés de détail, alertes de partage PDF et messages d’erreur ; les références, montants FCFA et signes +/− restent lisibles.
- Revue KYC admin : traduction des filtres, états, actions, détails du dossier, historique et messages de décision, sans modifier les statuts ni identifiants serveur.

### Résultats de validation

- `pnpm check` : réussi.
- `pnpm test` : 30 tests réussis, 1 ignoré.
- `pnpm build` : réussi.
- `git diff --check` : réussi.
- Captures Web isolées validées en 375×812 pour KYC, Transaction, Packs, Tutoriels, Support et écran technique ; captures desktop 1280×800 validées pour connexion admin et 2FA. Aucun débordement visible dans ces captures françaises.
- Les textes et la direction arabes ont été vérifiés statiquement sur toutes les routes fonctionnelles ; les écrans principaux avaient également été vérifiés visuellement en arabe dans le lot précédent.

### Limites restantes de l’audit

- Aucun appareil Android, iOS ou émulateur n’est disponible dans cette session : l’audit natif RTL/LTR, clavier, caméra, biométrie et safe areas reste explicitement non validé.
- Les écrans admin protégés par session (`/admin`, Utilisateurs, Cartes, Catalogue et KYC avec données) n’ont pas pu être validés avec une session admin interactive dans la capture directe ; la connexion et la 2FA sont validées visuellement, mais le parcours authentifié doit encore être testé avec un compte de test.
- Le basculement arabe interactif n’a pas été rejoué sur chaque route pendant cette passe sans navigateur interactif ; les traductions, la direction racine et les contraintes LTR des valeurs sensibles ont été vérifiées dans le code. Une passe interactive FR→AR sur web puis sur appareils reste nécessaire avant de déclarer l’exigence « 100 % » satisfaite.

## Refonte UI/UX premium — premier lot livré — 11 décembre 2026

La refonte UI/UX premium et motion design a commencé à partir du brief `pasted_content_2.txt`. Ce premier lot reste strictement visuel et préserve :

- les couleurs et la structure fonctionnelle existantes ;
- les requêtes, endpoints, authentification téléphone/OTP/PIN/biométrie, KYC, cartes, Supabase et administration ;
- Google Authenticator `aal2`, le stockage privé KYC et les règles de sécurité ;
- le multilingue français/arabe, la direction LTR/RTL et la lisibilité des données sensibles ;
- les badges KYC dynamiques, les cartes Express/Standard et les informations masquées/révélables.

Le lot livré comprend `MotionPressable` et `StaggeredEntrance` dans `components/tchadpay-ui.tsx`, avec compression spring et retour haptique désactivé ; une lueur animée discrète utilise les couleurs existantes. Les boutons, cartes, filtres, lignes, tutoriels, écrans d’authentification, écrans KYC et actions admin qui utilisaient encore `Pressable` réutilisent désormais cette fondation. La barre mobile est flottante, arrondie et dispose d’un indicateur d’onglet actif animé. Les cartes virtuelles affichent également les éléments visuels de marque, puce, sans-contact et durée sans modifier les données métier.

Le premier rendu de chaque écran reste visible immédiatement ; l’entrée progressive utilise seulement une légère translation et un fondu de faible amplitude pour rester fiable sur React Native Web et dans les captures automatisées. Le padding inférieur des onglets a été augmenté pour éviter que les derniers éléments passent sous la barre flottante.

Validations du lot : `pnpm check`, `pnpm test` (30 réussis, 1 ignoré), `pnpm build`, `git diff --check`, captures Web mobiles 375×812 et desktop 1280×800 sur l’accueil, l’activité, le support et la connexion admin. Aucun débordement visible n’a été observé dans les captures contrôlées. Les tests natifs Android/iOS et le parcours admin authentifié réel restent à effectuer selon les limites déjà documentées.

Le lot est enregistré dans Git avec le commit `e4f05444cf1cfbefebacf1bccf8c4039c2adbcd2` (`feat: add premium motion UI foundation`) et poussé sur `origin/main`.

La suite de la refonte doit poursuivre par lots visuels sur les écrans Cartes, Profil, Tutoriels, Auth/KYC et les vues admin, avec des animations locales supplémentaires pour les modales, tiroirs et changements d’état, sans toucher aux requêtes, endpoints, rôles, règles de sécurité ou au multilingue FR/AR.

## Refonte UI/UX premium — deuxième lot livré — 12 décembre 2026

Le deuxième lot approfondit les micro-interactions sans modifier les flux métier :

- transition étagée fiable entre les vues Liste, Choix, Récapitulatif, Détails et Recharge de l’écran Cartes ;
- badge KYC dynamique `Non vérifié`, `Vérifié Standard` ou `Vérifié Avancé` dans l’en-tête Profil ;
- commutateur de notifications du Profil avec déplacement spring du bouton, sans double déclenchement ;
- transition étagée entre la liste et le détail des Tutoriels ;
- transition étagée du parcours Authentification entre saisie du téléphone et saisie du PIN ;
- entrée animée de l’état KYC et changement animé de l’offre Express/Standard dans le catalogue admin.

Les wrappers de scène utilisant un scale animé ont été écartés après contrôle Web, car ils pouvaient rendre certaines routes vides pendant le bundling React Native Web. Le lot conserve donc `StaggeredEntrance`, déjà validé sur Web, ainsi que les interactions spring/haptiques partagées du premier lot.

Validations du deuxième lot : `pnpm check`, `pnpm test` (30 réussis, 1 ignoré), `pnpm build` et `git diff --check`. Captures Web stabilisées contrôlées à `375×812` sur Cartes, Profil, Tutoriels, Auth et KYC ; à `768×1024` sur Cartes, Profil et Auth ; et à `1280×800` sur les routes utilisateur Accueil, Cartes, Profil et Tutoriels. Aucun débordement visible dans les captures stabilisées. Le catalogue admin a été sollicité en capture, mais sa route protégée nécessite une session admin interactive : cette capture ne constitue donc pas une validation authentifiée du catalogue. Une capture d’authentification a été reprise après bundling complet pour éviter l’état transitoire `Bundling…`.

## Refonte UI/UX premium — troisième lot admin en cours — 12 décembre 2026

Le troisième lot commence par une amélioration locale et sans risque du shell d’administration : l’onglet correspondant à la route active dispose désormais d’un repère orange vertical, en complément de son fond et de son icône accentués. Le repère fonctionne dans la navigation latérale desktop comme dans la navigation horizontale mobile, sans modifier les routes, les permissions, les requêtes ou les états métier.

Les vues Dashboard, Revue KYC, Utilisateurs et Cartes conservent leurs entrées progressives partagées via `AdminShell` et `StaggeredEntrance`. Une première tentative d’envelopper individuellement les lignes de listes a été écartée après vérification TypeScript, afin de ne pas fragiliser les JSX compacts et les états de chargement/pagination. Les futures animations de lignes devront être introduites avec des composants dédiés plutôt qu’avec des wrappers ajoutés dans des expressions conditionnelles monolignes.

Validation du lot : `pnpm check`, `pnpm test` (30 réussis, 1 ignoré), `pnpm build` et `git diff --check` réussis. Les limites précédentes restent inchangées : pas de validation native Android/iOS et pas de parcours admin authentifié réel déclaré comme validé.

## Audit technique bilingue — écrans admin et Cartes — 12 décembre 2026

Le premier point du TODO technique a été poursuivi sur les libellés visibles du Dashboard, de la revue KYC, des Utilisateurs, des Cartes admin, du Catalogue cartes et du shell admin. Les titres, sous-titres, états de chargement/erreur/vide, filtres, navigation, confirmations et messages de sécurité ciblés utilisent maintenant le français ou l’arabe selon la locale active. Les statuts serveur, les identifiants, les produits Express/Standard, les montants, les références provider et les paramètres tRPC restent inchangés.

Le parcours Cartes utilisateur a également reçu la localisation de plusieurs messages PIN et de recharge qui restaient français seuls. Les valeurs sensibles continuent d’être affichées en LTR lorsque nécessaire.

Validations : `pnpm check`, `pnpm test` (30 réussis, 1 ignoré), `pnpm build` et `git diff --check` réussis. L’audit interactif natif Android/iOS et la validation admin avec une session authentifiée réelle restent non réalisés, conformément aux limites documentées.

Le prochain travail technique recommandé est d’ajouter des tests ciblés sur la persistance FR/AR, les descriptions bilingues des plans et le rendu des badges KYC, puis de poursuivre l’audit des écrans secondaires restants.

## Tests ciblés de localisation — 12 décembre 2026

Le contrôle visuel natif Android/iOS du point 2 reste bloqué faute d’appareil ou d’émulateur disponible dans cette session ; il n’est pas déclaré validé. Le point suivant réalisable a été traité avec `tests/localization.test.ts`.

Les tests de cette passe historique couvraient les anciens badges KYC `unverified`, `standard` et `advanced` dans les deux langues. Le modèle métier a ensuite été durci et les valeurs sont désormais normalisées vers `unverified`/`verified` par la migration de sécurité dédiée.

Résultats : `pnpm check` réussi, `pnpm test` avec 33 tests réussis et 1 ignoré, `pnpm build` réussi et `git diff --check` réussi. La prochaine étape reste la préparation d’une passe native RTL/LTR sur Android et iOS, puis l’audit de sécurité avant pilote.

## Badge KYC binaire et audit sécurité — 12 décembre 2026

L’affichage utilisateur des badges KYC est désormais limité à deux états : `! unverified` en rouge pour un compte non vérifié et `✓ Verified` en vert pour un compte vérifié. Les anciennes valeurs `standard` et `advanced` ne constituent plus des niveaux KYC ou de carte; elles sont normalisées vers `verified`, tandis que les colonnes documentaires `advanced_*` restent uniquement optionnelles pour l’examen.

Le point 8 du TODO a été lancé avec un audit statique complet du code source, des migrations et des surfaces d’authentification. Le rapport est enregistré dans `docs/zenapay/AUDIT_SECURITE_CODE_SOURCE_2026-12-12.md`. Les priorités bloquantes identifiées sont le proxy de stockage générique non authentifié, le PIN récupérable dans AsyncStorage sur Web, les sessions mobiles longues, l’absence de rate-limit TOTP, la course step-up, la biométrie non prouvée côté serveur, le provider de cartes démo actif et le reçu HTML non échappé.

Le projet ne doit pas être déclaré prêt pour un pilote public avant correction ou acceptation formelle de ces risques. Les secrets runtime, la configuration réellement déployée de Supabase/RLS, le reverse proxy, le WAF, les builds natifs et les tests dynamiques restent à vérifier séparément.

## Mise à jour sécurité et modèle KYC binaire — 12 décembre 2026

Le modèle KYC métier est désormais strictement binaire : `unverified` ou `verified`. L’approbation KYC attribue uniquement `verified`; un compte `unverified` ne peut ni créer ni recharger une carte. Les anciennes valeurs `standard` et `advanced` sont normalisées par migration et ne représentent plus des niveaux de badge ou de carte. Les colonnes `advanced_*` restent uniquement des données documentaires optionnelles conservées pour compatibilité et examen.

Le provider de cartes de démonstration est désactivé : création et recharge échouent tant qu’un adaptateur provider réel n’est pas configuré. La migration `20261212140000_binary_kyc_security_hardening.sql` ajoute la normalisation et le garde-fou SQL associés.

La Priorité 1 sécurité a été traitée point par point. Les recherches `.or()` de `server/admin-users.ts`, `server/admin-cards.ts` et `server/kyc-db.ts` passent par `server/postgrest.ts`; `auth.lookupPhone` est limité et ne renvoie plus de prénom; le PIN n’est plus stocké de façon récupérable dans `AsyncStorage` sur Web. Les contrôles déjà présents concernant secrets, hash scrypt, RBAC, IDOR, XSS, CORS, rate limiting et webhooks sont conservés. Le rapport détaillé est disponible dans `docs/zenapay/RAPPORT_SECURITE_PRIORITE_1_2026-12-12.md`.

## Contrôles encore non livrés ou à confirmer

- Le rate limiting reste en mémoire et doit devenir distribué/persistant avant un déploiement multi-processus; cela concerne notamment le TOTP admin.
- Le provider de cartes réel et les notifications WhatsApp Business réelles ne sont pas livrés.
- La validation dynamique de Supabase/RLS, du reverse proxy, du WAF et des builds natifs Android/iOS reste à effectuer dans les environnements correspondants.
- La biométrie reste une vérification locale; aucune biométrie serveur n’est déclarée.
- Les tests natifs Android/iOS, le parcours admin authentifié réel et les tests d’acceptation métier complets restent à planifier.

Les prochains changements doivent préserver le couple KYC `unverified`/`verified`, le blocage carte côté serveur et SQL, le stockage privé KYC, l’authentification admin `aal2` et l’absence de secrets dans les bundles frontend.

## Priorité 2 sécurité — 13 décembre 2026

Le traitement de la Priorité 2 a commencé et les corrections suivantes sont intégrées : le rate limiting distribué et atomique Supabase couvre désormais les appels sensibles avec un repli local strict; le step-up serveur accepte uniquement la preuve PIN réellement vérifiée; les anciennes méthodes biométriques sont normalisées en base; les challenges TOTP admin disposent d’un compteur persistant et d’un verrouillage après cinq échecs; les clés d’idempotence sont obligatoires pour la création et la recharge de carte; les modifications du catalogue admin journalisent l’état avant/après.

ZenaPay ne persiste pas de PAN ou de CVV dans ses tables de cartes : seules les données minimales nécessaires, dont les quatre derniers chiffres et la référence provider, sont conservées. Le chiffrement au repos du stockage KYC, de Supabase et du provider réel reste à confirmer dans leurs environnements de déploiement.

Le rapport est disponible dans `docs/zenapay/RAPPORT_SECURITE_PRIORITE_2_2026-12-13.md`. La purge quotidienne des buckets est désormais planifiée par `pg_cron` via la migration `20261213140000_rate_limit_bucket_retention.sql`. Les prochaines étapes sont la réconciliation/outbox avec le provider réel, les tests de concurrence sur environnement Supabase de test et la rotation/révocation avancée des sessions utilisateur.

## Sessions utilisateur mobiles — implémentation — 13 décembre 2026

Le point 6 est implémenté côté serveur et raccordé au client natif. Les connexions OTP/PIN utilisent `user_sessions` avec access token opaque de 15 minutes, refresh token opaque de 30 jours, hash SHA-256 uniquement en base, rotation atomique à usage unique, révocation globale et purge planifiée. Les tokens natifs sont persistés uniquement dans `expo-secure-store`; OAuth, les sessions cron, l’administration, le KYC, les cartes et les règles `unverified`/`verified` restent séparés et inchangés.

La migration `20261213150000_mobile_session_rotation.sql` a été appliquée au projet Supabase ZenaPay. La table, les deux fonctions SQL et le job `zenapay-user-session-purge` à `03:47 UTC` ont été vérifiés directement. Les tests de contrat couvrent les TTL, le hashage, la rotation à usage unique, la purge et l’absence de logs de tokens.

La validation native complète reste explicitement ouverte : il faut encore exécuter sur Android et iOS un login OTP, un login PIN/biométrique, une expiration d’access token, une rotation réussie, une réutilisation refusée, une révocation globale et deux appareils simultanés sur un environnement de test contrôlé. Le provider de cartes réel et WhatsApp Business restent également hors périmètre livré.

## Audit bilingue complémentaire — Cartes utilisateur et Utilisateurs admin — 15 décembre 2026

Le parcours utilisateur de création, résumé, paiement et recharge de carte a été repris pour supprimer les libellés visibles restés uniquement en français. Les messages KYC, le catalogue, les résumés de frais et durée, les opérateurs, les états de paiement, les confirmations et les transactions utilisent maintenant le français ou l’arabe selon la locale active. Les dates de transaction respectent également la locale active, tandis que les noms des opérateurs, les produits Express/Standard, les identifiants et les montants restent des valeurs métier non traduites.

L’écran admin Utilisateurs localise désormais les états Actif/Bloqué, les libellés de profil, les métadonnées, les sections KYC et les actions de pagination. Les résultats du scan statique ne relèvent plus de texte métier non localisé dans les écrans ciblés ; les libellés de bascule de langue affichent volontairement la langue opposée et les tableaux de données conservent leurs valeurs internes.

Validations de cette passe : `npm run check`, `npm test -- --run` avec 62 tests réussis et `git diff --check`. Le script de build disponible dans ce dépôt est `npm run build` ; `npm run build:server` n’existe pas et n’est donc pas utilisé. La validation interactive FR→AR sur chaque route, le RTL natif Android/iOS, les safe areas/claviers et le parcours admin avec session authentifiée restent ouverts conformément au TODO technique.
