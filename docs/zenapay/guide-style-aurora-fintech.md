# Guide de style Aurora Fintech

## Intention

Aurora Fintech associe une nuit bleutée, des accents dorés et des détails cyan. L’interface doit donner une impression de précision et de calme. Elle évite les effets décoratifs qui ralentissent la lecture ou suggèrent une capacité non livrée.

## Palette

| Rôle | Token ou valeur | Usage |
|---|---|---|
| Noir bleuté | `#050B1A` | profondeur et arrière-plans premium |
| Marine | autour de `#0A1735` | hero, panneaux de confiance et footer |
| Ambre | autour de `#F5A33D` | actions principales et appels à la liste d’attente |
| Cyan | autour de `#2DD4F0` | accents technologiques et Express |
| Or | autour de `#D9A93B` | détails Standard et éléments premium |
| Aubergine | `#1B1030` | surface visuelle de la carte Standard |
| Fond clair | autour de `#F5F7FB` | sections de lecture et pages FAQ/légales |

L’ambre est réservé aux actions. Le cyan sert à qualifier la technologie. L’or reste secondaire. Les états d’erreur, de succès et d’information doivent aussi être identifiés par du texte ou une icône.

## Typographie

La passe actuelle ne charge pas de famille Web dédiée. Elle utilise le rendu système de React Native Web afin de limiter le poids initial. Une prochaine décision peut introduire une police géométrique sous-ensemble pour les titres et une police arabe dédiée, mais elle devra être mesurée sur le budget initial.

Les titres utilisent un poids élevé et une largeur limitée. Les textes de lecture gardent une taille d’au moins 13 px sur Web lorsque le contexte le permet. En arabe, la hauteur de ligne doit rester supérieure à la taille nominale pour éviter les collisions.

## Formes et surfaces

Les rayons principaux se situent entre 22 et 34 px. Les boutons utilisent un rayon moyen de 14 à 16 px. Les cartes doivent conserver un bord visible, une ombre légère et un contraste suffisant avec le fond.

Le glassmorphism reste discret : transparence, bord et halo sont des indices de profondeur, pas le support de l’information. Les textes ne doivent jamais dépendre d’un reflet ou d’un effet animé pour être compris.

## Cartes Express et Standard

Express utilise une surface bleu-cyan sombre, des filets lumineux et une puce neutre. Standard utilise une surface aubergine sombre, des détails or et le même niveau de lisibilité. Les deux cartes portent `ZenaPay`, `NOM PRÉNOM`, un numéro masqué, une durée et `RÉSEAU À CONFIRMER`.

La page Offres affiche les cartes dans une zone suffisamment haute pour préserver le haut du visuel. Aucun badge ne doit recouvrir le logo ou le nom affiché sur la carte.

## Motion design

Les révélations utilisent Reanimated et les primitives existantes. Le flottement est lent et limité. L’alternance du hero change de carte toutes les quelques secondes uniquement lorsque `prefers-reduced-motion` n’est pas actif.

Lorsque la réduction de mouvement est active, la page conserve la hiérarchie mais supprime l’alternance automatique et le déplacement vertical. Le contenu reste consultable sans attendre une animation.

Aucune dépendance WebGL, GSAP, Lenis ou R3F n’est ajoutée dans cette passe. Le pseudo-3D actuel protège le temps de chargement, la compatibilité React Native Web et le partage de routage avec l’application mobile.

## Responsive et RTL

La grille utilise des colonnes flexibles avec un minimum raisonnable. Les blocs passent à la ligne avant que le contenu ne soit comprimé. Les boutons peuvent se placer sur plusieurs lignes. Les nombres, les codes et `+235` restent lisibles en LTR dans un contexte arabe.

La navbar garde les onglets au centre sur desktop. Sur mobile, le logo et le sélecteur de langue occupent une ligne dédiée, puis la navigation passe en grille souple.

## Composants de référence

- `PublicShell` : cadre, navbar, footer et sélecteur FR/AR.
- `PublicPage` : largeur maximale et marges latérales.
- `SectionHeader` et `Eyebrow` : hiérarchie éditoriale.
- `PublicButton` : appels à l’action institutionnels.
- `GlassCard` : panneaux de contenu.
- `PublicCardVisual` : visuels neutres des cartes.
- `Reveal` : entrée progressive compatible avec le système existant.
- `OrbitalBackdrop` : profondeur graphique légère sans ressource externe.
