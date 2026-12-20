# Rapport d’audit de la vitrine publique ZenaPay

## Périmètre audité

L’audit couvre la vitrine Web publique : Accueil, Offres, Services, À propos, FAQ, Contact et pages légales. Les routes applicatives `/app`, `/cards`, `/tutorials`, `/history` et `/profile` restent hors périmètre de modification.

Les contrôles visuels précédents ont été réalisés sur 1440 × 900, 768 × 1024 et 390 × 844. La passe actuelle reprend ces trois seuils pour traiter les défauts signalés sur les cartes et sur l’accueil.

## Inventaire technique

| Élément | État observé |
|---|---|
| Routage | Expo Router partagé mobile/Web |
| UI | React Native Web et composants publics dédiés |
| Langage | TypeScript |
| Styles | Styles inline React Native, NativeWind présent dans le projet, tokens dans `lib/tchadpay-theme.ts` et primitives partagées |
| Motion | React Native Reanimated et révélations étagées existantes |
| Données publiques | Configuration locale dans `components/public/site.config.ts` |
| Langues | Français et arabe, direction LTR/RTL synchronisée au document |
| Persistance liste d’attente | Locale et non persistée |
| WebGL | Non requis ; rendu pseudo-3D CSS/React Native avec repli statique |
| Polices | Aucune déclaration de police Web dédiée repérée dans les fichiers publics audités ; le rendu repose sur la pile native/système |

Le poids du dossier `dist` observé localement est d’environ 8,9 Mo et inclut l’ensemble de l’application, les dépendances et les artefacts de build. Il ne constitue pas une mesure isolée du JavaScript initial public compressé. Une mesure Lighthouse dédiée devra être faite sur l’URL de prévisualisation finale pour valider le budget de 200 Ko compressés.

## Structure et direction visuelle

La vitrine utilise un fond clair bleuté, une navbar blanche arrondie, un hero marine, des accents ambre et cyan, des cartes vitrées et de grands rayons. Les cartes Express et Standard sont des visuels neutres pseudo-3D. Elles n’affichent ni réseau de paiement, ni nom réel, ni numéro réel.

La hiérarchie est désormais organisée autour d’un message court, d’un appel à la liste d’attente, d’un parcours en quatre étapes, des offres, des fonctions, de la sécurité, des publics, de l’équipe institutionnelle, de l’éducation et d’une FAQ courte.

## Défauts traités dans cette passe

Le badge Express/Standard de la page Offres a été déplacé dans un emplacement qui ne recouvre plus le logo de la carte. La zone de présentation a été augmentée pour éviter le rognage vertical.

La grille Offres enveloppe maintenant chaque carte dans une colonne flexible. Les deux offres occupent la largeur disponible sans troisième emplacement vide.

La légende technique du hero a été remplacée par une légende éditoriale : « Deux cartes, un choix clair. »

L’accueil réduit son espace vertical initial afin de limiter le vide sous le hero. Il présente maintenant le parcours en quatre étapes, les publics cibles, des rôles d’équipe neutres, l’éducation à renseigner, une FAQ courte et la liste d’attente.

La détection explicite de `prefers-reduced-motion` désactive l’alternance automatique et le flottement animé des cartes du hero. Le rendu reste lisible avec une composition statique.

## Points de contrôle responsive

À 1440 px, la navigation est centrée dans une enveloppe institutionnelle, le hero exploite l’espace horizontal et les cartes gardent une taille lisible. Les offres occupent deux colonnes équilibrées.

À 768 px, les blocs passent naturellement sur plusieurs lignes. Les cartes restent contenues dans leur colonne et aucun texte ne dépend de la couleur seule.

À 390 px, le hero devient vertical, les cartes restent dans une zone bornée et les boutons se replient. Les contenus longs utilisent le flux vertical natif plutôt qu’un positionnement fixe.

## Accessibilité et RTL

Les boutons publics portent des rôles et libellés d’accessibilité. Les informations importantes restent textuelles. Les numéros `+235` sont conservés dans une forme lisible et les pages publiques synchronisent LTR/RTL avec la langue sélectionnée.

Une recette complémentaire avec clavier, lecteur d’écran et vraie connexion lente reste à effectuer sur l’URL de prévisualisation. Les textes arabes doivent aussi être relus par un locuteur avant publication institutionnelle.

## Risques et suites

Le domaine public réel, les URL canoniques définitives, les liens App Store/Google Play, les coordonnées officielles et les tarifs restent à fournir. Aucun de ces éléments n’est inventé dans le code.

La mesure Lighthouse mobile et la capture automatisée en arabe devront être réalisées sur l’environnement de prévisualisation final. Les routes mobiles doivent continuer à être vérifiées par tests non destructifs après chaque passe publique.
