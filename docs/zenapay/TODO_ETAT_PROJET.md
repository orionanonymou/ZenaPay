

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

## Point d’arrêt avant travaux parallèles — 18 décembre 2026

Le développement est volontairement mis en pause sur le TODO technique afin de traiter d’autres sujets avant d’y revenir. L’état de reprise est le suivant :

### Restant prioritaire dans le TODO technique

1. **Recette native Android et iOS** : vérifier les parcours FR/AR, le RTL arabe, les tailles de texte, les boutons, les champs OTP/PIN, la biométrie locale et les écrans KYC sur un appareil ou un émulateur connecté.
2. **Captures Web finales** : rejouer les captures FR et AR aux formats 375×812 et 1280×800 sur le runtime stabilisé, puis contrôler les débordements horizontaux et les textes non localisés dans le DOM.
3. **Clôture de l’audit multilingue** : corriger toute anomalie éventuellement révélée par ces validations natives et visuelles, puis mettre à jour les preuves de recette dans cette documentation.
4. **Fonctionnalités externes à ne pas déclarer comme livrées sans raccordement réel** : intégration WhatsApp Business et intégration d’un fournisseur de cartes virtuelles réel, avec tests d’intégration autorisés et secrets configurés.
5. **Modules admin encore en préparation** : transactions, packs/offres, support, paramètres et journal d’activité complet restent à activer lorsqu’ils disposeront de leurs repositories et procédures serveur persistés. Les routes et permissions existantes ne doivent pas être modifiées prématurément.
6. **Diagrammes produit à réaliser ultérieurement** : le cahier des charges, le business plan et le Business Model Canvas sont déjà réalisés par le porteur du projet. Seuls les diagrammes restent à préparer dans les prochains jours.

### Éléments déjà clôturés et à ne pas refaire

- Refonte UI/UX premium et motion design des lots livrés.
- Bilingue français/arabe, persistance de langue et direction RTL/LTR sur les écrans audités.
- Badges KYC limités à `unverified` et `verified`, avec blocage de création et de recharge avant validation.
- Parcours PIN, OTP, sessions mobiles, profil éditable et biométrie locale déjà raccordés selon l’état courant.
- Tests automatisés, build, contrôle du diff et synchronisation GitHub effectués lors du dernier checkpoint.

La reprise devra commencer par les points 1 et 2 ci-dessus, sans réouvrir les migrations Supabase ni modifier les endpoints, rôles, règles de sécurité, secrets ou modèle KYC sans demande explicite.

## Nouvelle feuille de route — Site vitrine futuriste et séparation de la console admin — 18 décembre 2026

Le prochain chantier porte sur la version Web vitrine publique de ZenaPay. Il devra être traité comme un produit séparé de l’application mobile existante, tout en réutilisant son identité visuelle, ses couleurs, ses règles FR/AR et ses contraintes métier. Le module admin sera revu après ce chantier, et aucune modification de sa protection actuelle ne doit être déduite automatiquement de cette feuille de route.

### Découpage fonctionnel proposé

#### Lot A — Socle public et architecture de séparation

- Créer la vitrine publique avec des routes distinctes de l’application mobile.
- Préserver l’application existante et ses routes utilisateur pendant la construction de la vitrine.
- Ne placer aucun lien, bouton ou indice admin dans la navbar, le footer, les métadonnées publiques ou le sitemap.
- Prévoir le chemin admin privé via une variable d’environnement non exposée au client public ; ne jamais coder `/admin` comme accès public de la vitrine.
- Ajouter `noindex, nofollow` et des contrôles serveur pour la zone admin lorsque sa refonte sera autorisée.

#### Lot B — Direction artistique et système de motion

- Réutiliser exactement les couleurs, boutons, badges, bordures, fonds et accents de ZenaPay.
- Construire un glassmorphism léger, des lueurs périphériques fines, des micro-textures discrètes et une hiérarchie lisible sur mobile et desktop.
- Implémenter les apparitions étagées, les transitions spring, les états focus, les press states et les tiroirs/modales responsives.
- Respecter `prefers-reduced-motion` et fournir un comportement statique accessible sans animation.

#### Lot C — Hero et showcase des cartes

- Afficher uniquement les cartes virtuelles **Express** et **Standard**.
- Exclure complètement toute mention de carte Premium.
- Mettre en scène les cartes dans un stage interactif avec tilt, parallaxe, reflet lumineux et bascule Express/Standard.
- Ajouter une transition vers l’aperçu des usages et du flux de recharge Mobile Money `+235`.
- Conserver les numéros, références et montants en lecture LTR, y compris lorsque la langue arabe est active.

#### Lot D — Pages commerciales et simulateur

- `/` : hero, showcase cartes, recharge `+235`, sécurité/KYC, ancrage local, preuve sociale et CTA de téléchargement.
- `/offres` : comparatif Express/Standard, usages, plafonds indicatifs, frais transparents et sélection vers le simulateur.
- Simulateur intégré à l’accueil et aux offres : montant, frais estimés et aperçu du débit, avec la mention obligatoire « simulation indicative » tant que les tarifs contractuels ne sont pas verrouillés.
- `/services` : cartes virtuelles, recharges Mobile Money, OTP WhatsApp, PIN/biométrie, RLS et notifications e-mail transactionnelles.

#### Lot E — Pages institutionnelles et conversion

- `/a-propos` : vision, équipe/pôles et ancrage au Tchad/N’Djaména.
- `/contact` : coordonnées officielles, support, présence locale, formulaire protégé contre l’abus et soumis à un rate limit.
- `/faq` : recherche et filtrage sur Express/Standard, recharges, OTP WhatsApp, KYC et reçus e-mail.
- Ajouter les CTA de téléchargement sans exposer de secret, PAN, CVV ou PIN.

#### Lot F — Pages légales, SEO et accessibilité

- `/mentions-legales`.
- `/politique-confidentialite`, avec procédure de suppression de compte.
- `/cgu`.
- Préparer les métadonnées, le sitemap et les règles d’indexation en excluant strictement l’admin.
- Vérifier le contraste, le clavier, les lecteurs d’écran, le responsive et le comportement FR/AR RTL.

#### Lot G — Données, notifications et gouvernance

- Utiliser uniquement les données métier autorisées : cartes virtuelles Express/Standard et recharges Mobile Money `+235`.
- Ne jamais ajouter ou afficher une fonctionnalité de retrait Mobile Money.
- Concevoir les notifications e-mail transactionnelles via domaine personnalisé et Resend, sans PAN, CVV ni PIN dans les messages.
- Ne créer aucune table, colonne, fonction PostgreSQL ou politique RLS sans afficher le SQL complet et obtenir une approbation écrite explicite préalable.
- Si une intégration WhatsApp, Resend ou fournisseur de cartes est seulement préparée, la présenter comme non livrée jusqu’aux tests réels.

### Ordre de reprise recommandé

1. Valider l’architecture de séparation entre vitrine publique, application mobile et future console admin.
2. Construire le socle vitrine, la navigation FR/AR et le design system partagé.
3. Implémenter le hero et le showcase Express/Standard avec mode réduit.
4. Développer les pages Offres, Services et le simulateur indicatif.
5. Ajouter les pages institutionnelles, FAQ, contact et pages légales.
6. Effectuer l’audit responsive, RTL/LTR, accessibilité, SEO et sécurité de la vitrine.
7. Revenir ensuite au module admin avec une proposition séparée avant toute modification de son chemin privé, de son authentification ou de ses politiques Supabase.

## État du Lot A — Socle public et séparation — 18 décembre 2026

Le socle public est implémenté sans migration SQL, sans modification Supabase et sans modification du module admin.

- Sur Web, `/` rend la vitrine publique et `/app` rend l’espace applicatif utilisateur existant.
- Sur mobile natif, l’accueil applicatif `/(tabs)` reste inchangé dans son rôle ; les redirections post-authentification sont centralisées pour choisir `/app` sur Web et `/(tabs)` sur natif.
- Le shell public propose Logo, Accueil, Offres, Services, À propos, Contact, sélecteur FR/AR, connexion, FAQ et pages légales, sans lien admin.
- Le hero public ne présente que les cartes virtuelles Express et Standard ainsi que les recharges Mobile Money `+235`. Aucune fonctionnalité de retrait Mobile Money n’est affichée.
- Les routes publiques secondaires existent comme écrans de transition localisés afin d’éviter les liens morts pendant les lots commerciaux et institutionnels suivants.
- La barre d’onglets de l’application est masquée sur la vitrine Web et reste disponible pour l’application native.
- Les captures Web stabilisées à 1280×800 et 375×812 confirment le rendu de `/`, `/offres` et `/app`, sans barre d’onglets sur la vitrine et sans débordement horizontal visible sur ces vues.
- `dir` et `lang` sont synchronisés avec la langue active (`ltr`/`fr` ou `rtl`/`ar`) par le layout racine ; les nombres, montants et références techniques conservent un rendu LTR.
- La définition du chemin admin privé par variable d’environnement et la révision de la protection serveur restent reportées au lot admin, conformément à la gouvernance demandée.

### Validation technique du Lot A

- `pnpm check` : réussi.
- `git diff --check` : réussi.
- `pnpm test -- --run` : 11 fichiers et 65 tests réussis.
- `pnpm build` : réussi (`dist/index.js` généré).
- La vérification DOM du preview confirme `dir="rtl"`/`lang="ar"` en arabe puis `dir="ltr"`/`lang="fr"` après basculement ; la largeur de défilement reste égale à la largeur viewport sur la capture desktop.

## État du Lot D — Pages commerciales et simulateur — 18 décembre 2026

Le lot commercial est livré côté vitrine publique, sans migration SQL, sans écriture Supabase et sans raccordement à un fournisseur externe.

- `/offres` présente uniquement Express et Standard avec visuels de cartes, durées, frais indicatifs, plafonds indicatifs, limites de dépôt et descriptions FR/AR.
- Le comparatif permet de sélectionner visuellement une offre et conserve les informations sensibles de carte hors de la vitrine.
- Le simulateur indicatif calcule localement une commission d’affichage de 3 % et le débit estimé ; il rappelle que le récapitulatif contractuel de l’application fait foi.
- `/services` détaille les cartes virtuelles, les recharges Mobile Money `+235`, les contrôles KYC/PIN/biométrie et le parcours en trois étapes.
- Les notifications externes WhatsApp Business et e-mail transactionnel sont présentées comme non livrées tant que le raccordement et les tests réels n’existent pas.
- Les textes commerciaux n’exposent ni PAN, ni CVV, ni PIN, ni lien admin, ni mention de carte Premium, ni fonctionnalité de retrait Mobile Money.
- Les tests navigateur ont confirmé le basculement arabe (`dir=rtl`, `lang=ar`), l’absence de débordement horizontal, le maintien des montants en LTR et le recalcul du simulateur sur 50 000 FCFA (`1 500` de commission, `51 500` de débit estimé).

### État du Lot E — Pages institutionnelles et conversion — 18 décembre 2026

Le lot institutionnel est implémenté côté vitrine publique, sans migration SQL, sans écriture Supabase et sans modification du module admin.

- `/a-propos` présente la vision de ZenaPay, son positionnement de plateforme technique/distributeur, ses pôles de clarté, sécurité et ancrage local au Tchad/N’Djaména, sans inventer d’équipe nominative ou d’adresse.
- `/contact` présente les parcours de support lié au compte, la FAQ, la présence au Tchad et les précautions de sécurité. Aucun e-mail, numéro ou adresse officielle n’est inventé.
- La vitrine ne prétend pas envoyer un formulaire public : aucun endpoint, stockage/notification, anti-abus et rate limit public ne sont raccordés. Le parcours renvoie vers le support authentifié de l’application.
- `/faq` propose une recherche locale, un filtrage par catégories et un accordéon bilingue FR/AR couvrant ZenaPay, Express/Standard, recharges `+235`, OTP, KYC, sécurité, paiements échoués, reçus e-mail et notifications externes non livrées.
- Les CTA institutionnels pointent uniquement vers `/auth/login`, `/offres`, `/faq` ou les parcours publics existants. Aucun lien admin, téléchargement fictif, secret, PAN, CVV, PIN, carte Premium ou retrait Mobile Money n’est exposé.
- Les données FAQ sont locales et indicatives ; aucun nouveau modèle, endpoint ou contrat Supabase n’a été introduit.

#### Validation technique du Lot E

- `pnpm check` : réussi.
- `git diff --check` : réussi.
- `pnpm test -- --run` : 11 fichiers et 65 tests réussis.
- `pnpm build` : réussi (`dist/index.js` généré).

## État du Lot F — Pages légales, SEO et accessibilité — 19 décembre 2026

Le volet légal informatif est livré côté vitrine publique, sans migration SQL, sans écriture Supabase et sans modification du module admin.

- `/mentions-legales` présente le positionnement de ZenaPay comme plateforme technique/distributeur, le périmètre Express/Standard et Mobile Money `+235`, les règles de sécurité et la réserve concernant les informations d’identification officielles non encore validées.
- `/politique-confidentialite` décrit les catégories de données, les finalités, le KYC, le stockage privé des justificatifs, la sécurité locale du PIN/biométrie et une procédure de demande de suppression via le support authentifié, sans promettre un endpoint public inexistant.
- `/cgu` décrit le rôle de ZenaPay, la validation KYC préalable, les offres et frais indicatifs, les obligations de sécurité et le statut non livré des intégrations externes avant raccordement et tests réels.
- Les trois pages sont bilingues FR/AR, utilisent le shell public partagé et proposent des CTA vers la connexion et la FAQ. Aucun lien admin, secret, PAN, CVV, PIN, carte Premium ou retrait Mobile Money n’est exposé.
- Les captures responsive confirment le rendu mobile des pages Confidentialité et CGU. Une capture de Mentions légales a été relancée pendant le bundling Metro et devra être recontrôlée après stabilisation du preview.
- Le domaine canonique public n’étant pas configuré dans le projet, aucune URL canonique ou métadonnée absolue inventée n’a été ajoutée. Le sitemap/robots et les métadonnées SEO définitives restent à finaliser après déclaration du domaine public réel, avec exclusion stricte de l’admin.

### Validation technique du Lot F

- `pnpm check` : réussi.
- `git diff --check` : réussi.
- `pnpm test -- --run` : 11 fichiers et 65 tests réussis.
- Les routes `/mentions-legales`, `/politique-confidentialite` et `/cgu` répondent en HTTP 200 sur le preview local.


## Lot F — SEO et accessibilité, passe d’implémentation — 19 décembre 2026

La passe SEO et accessibilité est implémentée sans migration Supabase, sans modification de la console admin, des rôles, des endpoints métier, des secrets ou du modèle KYC.

- `components/public/public-seo.tsx` centralise les titres, descriptions, Open Graph, Twitter Card, langue SEO et robots meta pour les neuf routes publiques autorisées.
- Les métadonnées absolues, `canonical`, `og:url` et l’indexation ne sont activés que lorsqu’une URL HTTPS officielle est fournie par `EXPO_PUBLIC_SITE_URL` ou `PUBLIC_SITE_URL`. Aucun preview interne n’est utilisé comme domaine canonique.
- `server/public-seo.ts` expose `robots.txt` et `sitemap.xml` à partir d’une liste explicite limitée à `/`, `/offres`, `/services`, `/a-propos`, `/contact`, `/faq`, `/mentions-legales`, `/politique-confidentialite` et `/cgu`.
- Sans domaine officiel, `robots.txt` interdit l’indexation du preview et `sitemap.xml` répond sans document canonique. Avec un domaine HTTPS valide, les chemins privés `/admin`, `/app`, `/api/`, `/auth/` et `/oauth/` restent exclus et le sitemap ne contient aucune route privée.
- Les contrôles de navigation publique principaux ont reçu des labels accessibles, les accordéons FAQ exposent leur état `expanded`, et un style `:focus-visible` rend la navigation clavier visible sur Web.
- Les nombres, montants, références, `+235`, PIN, OTP et identifiants techniques restent protégés par les règles LTR existantes en contexte arabe. Les textes publics restent limités aux cartes Express/Standard et aux recharges Mobile Money, sans retrait, Premium, PAN, CVV ou PIN exposé.

### Validation de cette passe

- `pnpm check` : réussi.
- `pnpm test -- --run` : 12 fichiers et 69 tests réussis, dont 4 tests SEO.
- `pnpm build` : réussi (`dist/index.js` généré).
- `git diff --check` : réussi.
- Le contrôle statique des composants publics confirme les rôles/labels des contrôles principaux et le focus clavier global. Les captures FR/AR 375×812 et 1280×800 ainsi que la recette native Android/iOS restent à rejouer sur un runtime/appareil stabilisé.
- Le seul élément bloquant pour l’indexation définitive reste la fourniture du domaine HTTPS public réel par le porteur du projet.
