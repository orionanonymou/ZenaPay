# État du projet ZenaPay — 10 décembre 2026

## Travaux réalisés

- Authentification par téléphone avec reconnaissance des clients existants.
- Parcours OTP pour les nouveaux numéros.
- PIN serveur avec vérification de l’ancien PIN avant modification.
- Biométrie locale pour le déverrouillage et les actions sensibles.
- Module KYC avec niveaux `unverified`, `standard` et `advanced`.
- Stockage privé des justificatifs avancés dans Supabase Storage.
- URLs signées courtes générées côté serveur après contrôle admin.
- Catalogue limité aux cartes Express 1 mois et Standard 3 mois.
- Contraintes backend et SQL pour l’émission selon le niveau KYC.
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
2. Vérifier visuellement les écrans secondaires déjà bilingues `auth/profile`, `language`, `profile-edit`, `support`, `technical` et `auth/login` sur appareils mobiles Android et iOS.
3. Ajouter des clés de traduction partagées plutôt que des appels `useT` isolés lorsque le volume augmentera.
4. Ajouter des tests dédiés au changement de locale, au rendu des descriptions de plans et aux libellés KYC.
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

## Point d’arrêt enregistré — 11 décembre 2026

Le développement est volontairement arrêté après le commit `a9f1fba` (`audit: complete bilingual screen review`), poussé sur `origin/main`. Le lot d’audit multilingue est validé par TypeScript, tests, build et captures Web isolées. Aucune modification supplémentaire n’est en attente dans le dépôt.

La prochaine demande planifiée est la refonte **UI/UX premium et motion design** de l’ensemble de ZenaPay, d’après le fichier `pasted_content_2.txt` fourni par le porteur du projet. Cette étape devra rester strictement visuelle et préserver :

- les couleurs et la structure fonctionnelle existantes ;
- les requêtes, endpoints, authentification téléphone/OTP/PIN/biométrie, KYC, cartes, Supabase et administration ;
- Google Authenticator `aal2`, le stockage privé KYC et les règles de sécurité ;
- le multilingue français/arabe, la direction LTR/RTL et la lisibilité des données sensibles ;
- les badges KYC dynamiques, les cartes Express/Standard et les informations masquées/révélables.

Le périmètre UI prévu comprend les cartes modulaires, les entrées étagées, transitions spring, shimmer/glow subtils, compression au toucher et retours haptiques, sans démarrer cette refonte avant la prochaine instruction explicite.
