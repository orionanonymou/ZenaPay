# Rapport d’inspiration Solimi

## Source observée

Source publique consultée le 20 décembre 2026 : [solimi.co](https://www.solimi.co/).

Le site présente une fintech togolaise autour de cartes prépayées et d’une application mobile. L’observation porte sur la structure éditoriale et le parcours de lecture. ZenaPay n’en reprend ni les textes, ni les images, ni les vidéos, ni les illustrations, ni les logos.

## Ce que j’adopte comme principe

- Une entrée immédiate par trois actions concrètes : commander, être accompagné et utiliser la solution depuis son téléphone.
- Une promesse principale courte, suivie d’un bouton d’exploration clairement identifiable.
- Des segments de publics distincts pour aider chaque visiteur à se reconnaître.
- Une section dédiée aux fonctions de la carte, présentées comme des usages compréhensibles.
- Des contenus d’éducation et des tutoriels séparés du discours commercial.
- Une section de preuves composée de critères simples : réactivité, fiabilité, efficacité et innovation.
- Un appel à l’action répété en bas de page, avec navigation vers les pages d’aide et les documents légaux.

## Ce que j’évite

- Les formulations qui promettent un accès mondial ou une disponibilité non contractualisée.
- Les logos de partenaires lorsque les accords ne sont pas publiés.
- Les visuels de réseau de paiement qui pourraient faire croire à un contrat existant.
- Les pages trop longues où les blocs se ressemblent sans hiérarchie claire.
- Les vidéos et animations lourdes chargées avant le contenu utile.
- Une preuve sociale composée uniquement de logos sans explication institutionnelle.

## Comment ZenaPay fait mieux

ZenaPay conserve une structure progressive, mais remplace la promesse large par un positionnement précis : plateforme technique et distributeur de cartes virtuelles émises par un prestataire tiers. La vitrine distingue clairement l’information publique et les opérations réservées à l’application mobile.

La direction Aurora Fintech renforce la hiérarchie avec un hero sombre, des cartes Express et Standard pseudo-3D réalisées sans dépendance WebGL, des accents ambre et cyan, ainsi qu’un repli statique pour les appareils limités. La configuration `showPartners = false` évite toute preuve commerciale non validée.

Le parcours ZenaPay est adapté au contexte tchadien : KYC avant les cartes, recharge Mobile Money annoncée comme bientôt disponible, numéro `+235` protégé en LTR, version française et arabe avec RTL, et tarifs affichés comme indicatifs tant qu’ils ne sont pas confirmés.

## Décision de conception

La structure observée chez Solimi sert de référence de rythme éditorial. La réalisation ZenaPay reste volontairement dans Expo Router, React Native Web, TypeScript, NativeWind et Reanimated. Aucune migration vers Next.js, R3F, GSAP ou Lenis n’est effectuée dans cette passe.
