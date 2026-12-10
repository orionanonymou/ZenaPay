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
- Sélection de la langue du payload OTP selon la préférence locale.
- Tests : TypeScript, Vitest, build et vérification des migrations Supabase.

## Dernier point de développement atteint

Le dernier lot traduit l’écran Activité, l’écran Profil, le dashboard admin ainsi que les listes admin Utilisateurs et Cartes. Les tests TypeScript, Vitest, le build serveur et `git diff --check` passent. Les descriptions arabes des plans ont été corrigées en base dans la migration `seed_arabic_card_plan_descriptions`.

## TODO technique restant

1. Poursuivre l’audit des textes français codés en dur dans les écrans secondaires et le panel admin.
2. Traduire les écrans admin restants : connexion et gestion du catalogue, puis les écrans secondaires `auth/profile`, `language`, `profile-edit`, `support` et `technical`.
3. Ajouter des clés de traduction partagées plutôt que des appels `useT` isolés lorsque le volume augmentera.
4. Ajouter des tests dédiés au changement de locale, au rendu des descriptions de plans et aux libellés KYC.
5. Tester visuellement le RTL sur Android, iOS et web avec les champs téléphone, OTP, PIN, FCFA et cartes masquées.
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
