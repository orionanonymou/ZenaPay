# Passe « Futuriste Premium » — fichiers et décisions

## Fichiers modifiés

| Fichier | Modification |
|---|---|
| `components/public/public-commercial.tsx` | Badge de carte déplacé, zone visuelle agrandie, grille Offres équilibrée |
| `components/public/public-home.tsx` | Légende éditoriale, détection `prefers-reduced-motion`, parcours en quatre étapes, publics, sécurité, équipe neutre, éducation, FAQ courte |
| `docs/zenapay/rapport-inspiration-solimi.md` | Rapport d’inspiration public sans copie |
| `docs/zenapay/rapport-audit-vitrine.md` | Inventaire et audit de la vitrine |
| `docs/zenapay/guide-style-aurora-fintech.md` | Palette, typographie, composants et motion |
| `docs/zenapay/liste-fichiers-passe-futuriste-premium.md` | Présent fichier |
| `docs/zenapay/TODO_ETAT_PROJET.md` | Addendum de suivi après validation |

## Décisions prises

La stack Expo Router, React Native Web, TypeScript, NativeWind et Reanimated est conservée. Cette décision évite une migration vers Next.js, R3F, GSAP ou Lenis et protège le routage partagé avec l’application mobile.

La 3D livrée dans cette passe est une pseudo-3D légère. Elle fournit une profondeur visuelle sans WebGL et dispose d’un rendu statique lorsque l’utilisateur demande la réduction des animations.

Les noms de l’équipe restent institutionnels tant qu’aucun nom n’est confirmé : « Porteur du projet — Direction produit » et « Pôle technique — À rejoindre ».

Aucun SQL n’est nécessaire pour ces changements. La liste d’attente reste locale et non persistée.

## Points d’attention

Le domaine réel, les métadonnées SEO absolues, les liens de stores, les coordonnées officielles, les tarifs et les partenaires restent à confirmer. Ils ne doivent pas être ajoutés sous forme fictive.

Les traductions arabes doivent être relues par un locuteur. Une recette visuelle arabe complète reste à exécuter sur l’URL de prévisualisation.

Le budget JavaScript initial et le LCP doivent être mesurés avec Lighthouse sur une build publique. Le poids du dossier `dist` global ne permet pas de conclure sur ce budget.

Les routes `/app`, `/cards`, `/tutorials`, `/history` et `/profile`, ainsi que Supabase, le KYC, les endpoints, l’authentification et les rôles, n’ont pas été modifiés.

## SQL

Aucun script SQL à valider pour cette passe.
