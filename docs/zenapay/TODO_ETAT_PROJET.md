

## Refonte UI/UX premium — lot 4 livré — 17 décembre 2026

Le lot 4 de la refonte visuelle est livré sur les écrans Cartes, Profil, Tutoriels et le shell d’administration. Les changements restent strictement visuels et ne modifient ni les requêtes tRPC, ni les règles KYC `unverified`/`verified`, ni l’authentification, les sessions, Supabase ou les données métier.

- Le catalogue de cartes dispose d’un anneau de sélection animé, d’un état « sélectionnée » explicite et d’une profondeur visuelle légère lors de la sélection.
- Le Profil reçoit un en-tête premium avec motifs de marque, lueur discrète et entrées étagées de ses sections.
- Les Tutoriels utilisent des transitions étagées pour les guides, le détail, les étapes et les actions, avec une profondeur visuelle cohérente et sans changer les contenus FR/AR.
- Le shell admin reçoit une barre de session plus lisible, un état actif renforcé et une lueur de marque discrète, tout en conservant les permissions et routes existantes.
- La validation DOM de la route Cartes confirme que l’écran est rendu avec son contenu ; la capture directe peut rester blanche lorsque la locale arabe persistée et le runtime Web sont capturés avant stabilisation visuelle.

Validations du lot : `pnpm check`, `pnpm test -- --run` avec 63 tests réussis, `pnpm build` et `git diff --check`. Une capture Web mobile à 375×812 confirme le rendu sans débordement visible sur Accueil, Profil et Tutoriels. Le prochain chantier reste le point 4 : audit multilingue et RTL final, puis les validations natives Android/iOS lorsqu’un appareil ou émulateur sera disponible.

## Audit multilingue et RTL final — passe de nettoyage — 17 décembre 2026

La passe finale couvre les écrans secondaires et le panel admin sans modifier les endpoints, les requêtes, les rôles, les règles de sécurité, Supabase, les sessions ou le modèle KYC binaire `unverified`/`verified`.

- Les erreurs backend encore visibles dans la réinitialisation PIN, l’édition du profil, la 2FA admin et les listes admin passent par le mapping FR/AR ; aucun `error.message` brut n’est destiné à l’utilisateur sur ces parcours.
- Les dates des détails utilisateurs et cartes admin utilisent maintenant la locale active (`fr-FR` ou `ar-TD`) avec une sortie lisible en arabe.
- Les statuts KYC visibles dans le détail utilisateur sont traduits ; les identifiants, emails, téléphones, références et montants restent protégés par un rendu technique LTR lorsque nécessaire.
- La navigation admin adapte l’indicateur actif à `left` en français et `right` en arabe. Le `whiteSpace: nowrap` rigide a été supprimé afin que les libellés puissent se réduire sans déborder.
- Le callback OAuth affiche désormais des messages d’échec FR/AR au lieu du fallback anglais.
- Les tests de localisation couvrent les badges KYC, la migration `en` vers `fr`, les montants, les descriptions bilingues, les dates dépendantes de la langue et les codes d’erreur backend.

Les validations automatisées restent la référence de cette passe : `pnpm check`, `pnpm test -- --run`, `pnpm build` et `git diff --check`. La validation Android/iOS sur appareils physiques ou émulateurs n’est pas déclarée comme réalisée dans le Sandbox faute d’appareil natif connecté ; elle reste une étape de recette à effectuer avant publication. Les captures Web FR/AR 375×812 et 1280×800 doivent également être rejouées sur le runtime stabilisé avant la clôture documentaire et le commit final.
