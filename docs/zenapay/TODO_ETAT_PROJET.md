

## Refonte UI/UX premium — lot 4 livré — 17 décembre 2026

Le lot 4 de la refonte visuelle est livré sur les écrans Cartes, Profil, Tutoriels et le shell d’administration. Les changements restent strictement visuels et ne modifient ni les requêtes tRPC, ni les règles KYC `unverified`/`verified`, ni l’authentification, les sessions, Supabase ou les données métier.

- Le catalogue de cartes dispose d’un anneau de sélection animé, d’un état « sélectionnée » explicite et d’une profondeur visuelle légère lors de la sélection.
- Le Profil reçoit un en-tête premium avec motifs de marque, lueur discrète et entrées étagées de ses sections.
- Les Tutoriels utilisent des transitions étagées pour les guides, le détail, les étapes et les actions, avec une profondeur visuelle cohérente et sans changer les contenus FR/AR.
- Le shell admin reçoit une barre de session plus lisible, un état actif renforcé et une lueur de marque discrète, tout en conservant les permissions et routes existantes.
- La validation DOM de la route Cartes confirme que l’écran est rendu avec son contenu ; la capture directe peut rester blanche lorsque la locale arabe persistée et le runtime Web sont capturés avant stabilisation visuelle.

Validations du lot : `pnpm check`, `pnpm test -- --run` avec 63 tests réussis, `pnpm build` et `git diff --check`. Une capture Web mobile à 375×812 confirme le rendu sans débordement visible sur Accueil, Profil et Tutoriels. Le prochain chantier reste le point 4 : audit multilingue et RTL final, puis les validations natives Android/iOS lorsqu’un appareil ou émulateur sera disponible.
