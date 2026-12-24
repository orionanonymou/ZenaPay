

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

## Refonte vitrine publique institutionnelle — 19 décembre 2026

La vitrine Web a été refondue pour devenir strictement institutionnelle et orientée présentation/téléchargement de l’application. Les clients ne disposent plus d’un accès de connexion ou de création de compte sur le site : ces parcours restent exclusivement dans l’application mobile. Aucun lien admin n’est exposé dans la navigation ou le pied de page.

- La navbar publique utilise une structure arrondie à bordure, avec Accueil, Offres, Services, À propos, FAQ et Contact, ainsi qu’un sélecteur FR/AR.
- L’accueil présente une direction premium desktop, un hero institutionnel, la mission, la vision, les pôles de l’équipe fondatrice sans noms non validés, les services, la sécurité et un bloc de téléchargement.
- Les cartes virtuelles Express et Standard sont présentées avec leurs visuels ZenaPay, une animation flottante et une scène responsive ; sur mobile, elles s’empilent dans la largeur disponible sans débordement horizontal.
- `components/public/public-download.tsx` active uniquement des URL HTTPS configurées pour l’App Store et Google Play. En leur absence, les boutons restent désactivés et affichent « bientôt disponible » ; aucune URL fictive n’a été ajoutée.
- Les textes publics restent limités aux cartes Express/Standard et aux recharges Mobile Money `+235`. Aucun retrait Mobile Money, carte Premium, PAN, CVV, PIN ou donnée client n’est affiché.
- Les anciennes références publiques à `/auth/login` et aux libellés de connexion client ont été retirées ou remplacées par des parcours institutionnels vers FAQ, Contact ou téléchargement.
- Les ancres de défilement utilisent `nativeID` pour conserver la compatibilité React Native Web et native.

### Validation de la refonte vitrine

- `pnpm check` : réussi.
- `pnpm test -- --run` : 12 fichiers et 69 tests réussis.
- `pnpm build` : réussi (`dist/index.js` généré).
- `git diff --check` : réussi avant clôture.
- Captures validées : accueil desktop `1280×800`, accueil mobile `375×812`, Offres/Services desktop et À propos/Contact/FAQ/légales mobile. La FAQ a été recapturée après stabilisation du bundling Metro.
- Contrôle navigateur arabe : `dir="rtl"`, `lang="ar"`, `scrollWidth=clientWidth=1280`, sans débordement horizontal.
- Contrôle navigateur français après retour depuis l’arabe : `dir="ltr"`, `lang="fr"`, `scrollWidth=clientWidth=1280`, sans débordement horizontal.
- La recette native Android/iOS, les URL officielles des stores et le domaine HTTPS canonique restent hors périmètre de cette étape.

## Passe responsive, navigation et motion design — 19 décembre 2026

Une seconde passe a été réalisée après contrôle sur les captures grand écran fournies. La vitrine exploite désormais davantage la largeur disponible sur PC et tablette au lieu de rester limitée à une colonne centrale trop étroite.

- Le conteneur public et le footer utilisent une largeur maximale adaptée aux écrans larges, avec des marges latérales conservées pour la lisibilité.
- La navigation principale est centrée sur desktop et tablette. Le bouton Contact jaune a été supprimé ; Contact reste uniquement un onglet institutionnel normal.
- Le sélecteur de langue utilise désormais `🇫🇷` pour le français et `ع` pour l’arabe, avec des labels accessibles conservés.
- Sur téléphone, la navbar passe sur une composition multi-ligne centrée afin que Accueil, Offres, Services, À propos, FAQ et Contact soient visibles sans devoir deviner un balayage horizontal.
- Le hero intègre des motifs futuristes discrets (cercles orbitaux et lignes) inspirés de la mise en scène de Solimi, sans réutiliser ses contenus ni ses fonctions non prévues pour ZenaPay.
- La carte Express et la carte Standard alternent automatiquement la position de premier plan toutes les quelques secondes, avec une variation d’échelle et de profondeur. Les messages du hero réapparaissent également par séquences courtes.
- Le shell public applique une apparition étagée aux pages ; les animations existantes restent compatibles avec un affichage statique lorsque les animations sont réduites.

### Références consultées et éléments retenus

- Solimi (`https://www.solimi.co/`) : hero visuel orienté bénéfice, téléchargements, blocs de services, argumentaire de confiance, médiathèque/tutoriels, partenaires, contact et footer institutionnel. Les mentions de retrait d’espèces et les offres spécifiques à Solimi ont été volontairement exclues de ZenaPay.
- Sony Group (`https://sony.com/en/`) : hiérarchie éditoriale claire, mise en avant de contenus, présentation de l’entreprise et des activités, actualités, réseaux sociaux et sitemap. Pour ZenaPay, cela se traduit par une hiérarchie mission → offres → sécurité → équipe → téléchargement → informations légales, adaptée à une fintech tchadienne.

### Validation de cette passe

- `pnpm check` : réussi.
- `pnpm test -- --run` : 12 fichiers et 69 tests réussis.
- `pnpm build` : réussi (`dist/index.js` généré).
- `git diff --check` : réussi avant clôture.
- Captures vérifiées sur accueil desktop `1920×930`, tablette `768×1024` et mobile `375×812`.
- Aucun CTA Contact jaune ni accès client Web ne subsiste dans les composants publics.

## Passe de conformité institutionnelle — 19 décembre 2026

La seconde passe de conformité de la vitrine publique est appliquée sans migration SQL, sans écriture Supabase, sans modification des routes mobiles, de l’authentification, des endpoints métier, des rôles ou du KYC.

Les anciens visuels de cartes contenant un nom réel, un numéro réel, une terminaison sensible ou un logo de réseau ont été retirés de la vitrine. `/offres` utilise désormais le composant neutre `PublicCardVisual`. Les offres Express et Standard lisent leurs durées, frais, plafonds et limites depuis `components/public/site.config.ts`, avec « À confirmer » / `سيتم التأكيد` pour les valeurs non validées. Le simulateur de commission codée en dur a été remplacé par un bloc « Tarifs communiqués au lancement » bilingue.

Les mentions « Sans frontières », « PIN à 6 chiffres » et « Télécharger l’application » ont été retirées des composants publics. Le positionnement retenu est « Paiements en ligne », « Code PIN et biométrie locale » et « Être prévenu au lancement ». La recharge Mobile Money est explicitement marquée « bientôt disponible » ; aucun opérateur, partenaire ou lien de store non contractualisé n’est inventé.

Le site conserve son rôle strictement institutionnel : aucun bouton de connexion ou de création de compte client Web. Les parcours liés au compte sont renvoyés explicitement vers l’application mobile. La liste d’attente de `public-download.tsx` reste locale et non persistée ; aucun stockage Supabase ne sera ajouté sans SQL complet affiché et approbation écrite préalable. La mention institutionnelle obligatoire reste présente : ZenaPay est une plateforme technique et un distributeur de cartes virtuelles émises par un prestataire tiers ; les frais, plafonds et limites affichés sont indicatifs.

### Validation de la passe

`pnpm check`, `pnpm test -- --run` avec 12 fichiers et 69 tests, `pnpm build` et `git diff --check` sont réussis. L’audit statique des composants publics ne trouve plus d’occurrence Visa/Mastercard, nom ou terminaison sensible, montant métier non validé, « Sans frontières », « PIN à 6 chiffres », « Télécharger l’application », route `/auth/login` ou connexion client Web. Les routes mobiles `/app`, `/cards`, `/tutorials`, `/history` et `/profile` n’ont pas été modifiées par cette passe.

## Addendum de recette responsive — 19 décembre 2026

Le contrôle visuel a détecté puis corrigé un défaut de layout desktop dans la navbar : le conteneur du logo occupait toute la ligne et masquait les onglets. La largeur du bloc de marque est maintenant adaptative ; les onglets Accueil, Offres, Services, À propos, FAQ et Contact sont visibles et centrés sur desktop/tablette, tandis que la composition multi-ligne mobile est conservée.

Les captures Web rejouées après correction confirment le rendu de l’accueil et des pages Offres/Services sur 1440×900 et 390×844, ainsi que de l’accueil et de la FAQ sur 768×1024. Les pages Offres et Services ont été recapturées après stabilisation du bundling Metro. Les captures initiales peuvent afficher brièvement l’écran « Bundling… » pendant la compilation d’une route ; elles ne constituent pas un défaut du rendu final. La capture arabe n’a pas été automatisée dans cette passe faute d’outil d’interaction navigateur disponible ; le sélecteur FR/AR et les traductions restent présents dans le code.

## Clôture de la refonte UI/UX premium publique — 20 décembre 2026

La réécriture complète de la vitrine publique est stabilisée sur le périmètre Web uniquement. Elle ne modifie ni l’application mobile, ni les routes `/app`, ni Supabase, ni les endpoints métier, ni les rôles, ni les règles KYC, ni l’authentification client ou administrateur.

- `components/public/public-ui.tsx` fournit maintenant un mini design system partagé : pages fluides, en-têtes éditoriaux, boutons, cartes vitrées, badges, motifs orbitaux et révélations étagées.
- `public-shell.tsx` utilise une navbar institutionnelle arrondie avec les onglets centrés Accueil, Offres, Services, À propos, FAQ et Contact. Le doublon FR/AR desktop a été corrigé : un seul sélecteur est affiché sur desktop comme sur mobile.
- `public-home.tsx` présente un hero sombre premium, les cartes Express/Standard en motion design avec alternance automatique de premier plan, les statistiques 02 / +235 / 01, la clarté de l’offre, la sécurité par conception, Mobile Money bientôt disponible et la liste d’attente locale.
- `public-commercial.tsx` harmonise `/offres` et `/services` avec le même langage visuel, les valeurs non validées « À confirmer » / « Tarifs communiqués au lancement » et les traductions arabes explicites des titres, descriptions, limites et étapes.
- `public-institutional.tsx` et `public-legal.tsx` restent bilingues, institutionnels et compatibles RTL/LTR. Les pages publiques ne proposent aucune connexion ou création de compte client Web ; les opérations restent dans l’application mobile.
- `public-card-visual.tsx` reste neutre : aucun vrai nom, PAN, terminaison sensible, logo de réseau, banque, partenaire ou opérateur non contractualisé. Les libellés visibles du visuel sont également localisés en arabe.
- Les CTA utilisent « Être prévenu au lancement » et la liste d’attente demeure locale et non persistée. Aucun lien App Store, Google Play ou domaine HTTPS fictif n’a été inventé.

### Recette visuelle et technique finale

- Captures contrôlées sur `/`, `/offres`, `/services` et `/faq` en desktop `1440×900`.
- Captures contrôlées sur `/` en tablette `768×1024` et sur les pages `/offres`, `/services` et `/faq` en mobile `390×844`.
- Le rendu confirme une navbar lisible, un hero large sur PC, une composition multi-ligne sur mobile, des cartes sans débordement horizontal intentionnel et une FAQ avec filtres horizontaux défilables.
- Les routes `/offres` et `/services` ont été recapturées individuellement après compilation Metro ; un état « Bundling… » peut seulement apparaître lors de la toute première compilation d’une route.
- Les appels `t()` des nouveaux blocs premium disposent de variantes arabes explicites. La persistance de langue reste limitée à `fr | ar`, avec migration de `en` vers `fr` dans les préférences existantes.
- `pnpm check` : réussi. `pnpm test -- --run` : 12 fichiers et 69 tests réussis. `pnpm build` : réussi. `git diff --check` : réussi.

La refonte est commitée et poussée sur `origin/main` ainsi que sur le dépôt GitHub `ZenaPay/main`. Restent hors de cette étape : le domaine HTTPS public réel, les métadonnées SEO absolues définitives, les URL officielles des stores, la recette native Android/iOS et les intégrations externes non raccordées. Aucun nouveau SQL ou stockage de liste d’attente ne doit être ajouté sans approbation écrite explicite.

## Passe « Futuriste Premium » — corrections finales et livrables — 20 décembre 2026

La passe complémentaire reste limitée à la vitrine publique. La page Offres corrige le badge qui recouvrait le visuel de carte, augmente la hauteur de la zone de présentation et répartit Express et Standard dans deux colonnes flexibles équilibrées. La légende technique du hero est remplacée par « Deux cartes, un choix clair. ».

L’accueil présente maintenant un parcours en quatre étapes, les publics particuliers/indépendants/petites équipes, le bloc de sécurité, une équipe institutionnelle sans nom inventé, une zone d’éducation et tutoriels à renseigner, une FAQ courte et la liste d’attente. `prefers-reduced-motion` est détecté explicitement sur Web : l’alternance et le flottement des cartes sont désactivés lorsque la préférence est active.

Les livrables sont enregistrés dans `docs/zenapay/rapport-audit-vitrine.md`, `docs/zenapay/rapport-inspiration-solimi.md`, `docs/zenapay/guide-style-aurora-fintech.md` et `docs/zenapay/liste-fichiers-passe-futuriste-premium.md`. L’analyse de Solimi est limitée à des principes de structure et d’expérience ; aucun contenu, logo, visuel ou média n’est copié.

Cette passe ne crée aucune table, colonne, politique RLS ou intégration externe. Les routes mobiles, Supabase, le KYC, l’authentification, les endpoints et les rôles restent inchangés. Restent à faire avant publication : mesurer le LCP et le budget JavaScript avec Lighthouse, terminer la recette arabe/RTL sur la prévisualisation, confirmer le domaine, les métadonnées SEO absolues, les stores, les tarifs, les coordonnées et les noms d’équipe.


## Addendum — audit responsive, RTL et composition finale de la vitrine — 20 décembre 2026

La passe de contrôle visuel a été poursuivie sur le périmètre Web public uniquement, sans modifier les routes mobiles, Supabase, les endpoints métier, les rôles, l’authentification ou le modèle KYC.

- Les huit routes publiques `/`, `/offres`, `/services`, `/a-propos`, `/contact`, `/faq`, `/mentions-legales` et `/politique-confidentialite` ont été capturées aux formats desktop `1440×900`, tablette `768×1024` et mobile `390×844` ; les zones hors premier écran ont aussi été vérifiées par inspection du code et du contenu rendu.
- Les conteneurs des pages institutionnelles et légales ont été élargis sur desktop : À propos/Contact utilisent `1280`, FAQ `1120` et les pages légales `1180`, tout en conservant des marges et une largeur mobile fluides.
- La navbar et le footer passent désormais en composition compacte sous `900 px`, ce qui stabilise la tablette et évite que les onglets changent de structure selon la longueur de la page. Le desktop conserve une navigation centrée ; le mobile conserve une composition multi-ligne lisible.
- Le contrôle mobile a détecté un chevauchement entre les statistiques du hero et les cartes Express/Standard. Un espacement vertical dédié a été ajouté avant le stage des cartes ; la capture mobile suivante confirme que les statistiques restent lisibles et que le visuel commence sous leur bloc.
- Les trois descriptions du bloc « Pour qui » utilisent maintenant de vraies variantes arabes : particuliers, indépendants et petites équipes ne réaffichent plus le texte français lorsque l’arabe est actif.
- Le sélecteur FR/AR a été testé dans le navigateur sandbox : le passage vers l’arabe active `dir="rtl"` et `lang="ar"`, inverse correctement la composition du hero et de la navbar, localise les sections, les cartes, les CTA, la FAQ, le footer et la liste d’attente, tout en conservant les marques, `+235` et les références techniques lisibles.
- Les captures initiales parfois blanches ou affichant le bundling ont été relancées individuellement après stabilisation de Metro ; elles sont traitées comme des états de compilation transitoires et non comme un défaut de composition final.

### Validation de l’addendum

- `pnpm check` : réussi.
- `pnpm test -- --run` : 12 fichiers et 69 tests réussis.
- `pnpm build` : réussi (`dist/index.js` généré).
- `git diff --check` : réussi.
- La recette native Android/iOS reste à effectuer sur appareil ou émulateur connecté. Le domaine HTTPS public réel, les métadonnées SEO absolues définitives, les URL officielles App Store/Google Play, les tarifs contractuels, les coordonnées confirmées et les intégrations externes restent volontairement non déclarés comme livrés.


## Addendum — baseline de performance Web et SEO serveur — 23 décembre 2026

Le preview Metro a d’abord été contrôlé après redémarrage : les neuf routes publiques Web répondent en HTTP `200`. Les endpoints `robots.txt` et `sitemap.xml` sont enregistrés par le serveur Express sur le port API `3000` ; ils ne sont pas des fichiers Metro sur le port `8081`. `robots.txt` répond avec une interdiction générale lorsque le domaine public n’est pas configuré, tandis que `sitemap.xml` reste volontairement indisponible tant que `PUBLIC_SITE_URL` ou `EXPO_PUBLIC_SITE_URL` ne contient pas le domaine HTTPS réel.

Un export Web statique de production a ensuite été généré dans un dossier temporaire hors dépôt afin de mesurer le bundle sans le coût du runtime Metro. Sur Lighthouse, le profil synthétique mobile obtient un score de performance de `70`, un FCP/LCP de `1,36 s`, un CLS de `0` et un TBT de `1,14 s`. Le profil desktop obtient un score de `73`, un FCP de `0,31 s`, un LCP de `3,77 s`, un CLS de `0` et un TBT de `170 ms`. Le transfert total observé est d’environ `4,09 Mo`, dont `3,22 Mo` de scripts, `412 Ko` d’image et `357 Ko` de police, sur dix requêtes initiales.

Ces valeurs constituent un baseline synthétique du bundle Expo Router + React Native Web ; elles ne valent pas mesure de terrain sur réseau tchadien réel. Aucune modification de bundling ou de séparation de dépendances n’est appliquée dans cette reprise, afin de ne pas fragiliser les routes mobiles et l’architecture Expo conservée. Une optimisation ultérieure pourra cibler le poids JavaScript initial, le TBT mobile et le LCP desktop après décision séparée.

### Validation de reprise

- Preview Metro et serveur API redémarrés avec la configuration Webdev existante.
- Routes publiques `/`, `/offres`, `/services`, `/a-propos`, `/contact`, `/faq`, `/mentions-legales`, `/politique-confidentialite` et `/cgu` : HTTP `200`.
- Export statique Web de production réussi dans `/tmp/zenapay-web-export`.
- Lighthouse mobile et desktop exécuté sur cet export local ; mesures archivées temporairement dans `/tmp` et non ajoutées au dépôt.
- Domaine HTTPS public, sitemap indexable, URLs officielles des stores, métadonnées absolues, recette native Android/iOS et intégrations externes restent non livrés tant que les informations et raccordements correspondants ne sont pas confirmés.


## Addendum — refonte maquette officielle, shell partagé et contrôle responsive — 23 décembre 2026

La vitrine publique a reçu une nouvelle passe directement alignée sur la maquette officielle fournie par le porteur du projet. Le périmètre reste strictement Web public : aucune route mobile, intégration Supabase, règle KYC, authentification, donnée métier ou console admin n’a été modifiée.

- `components/public/public-shell.tsx` utilise désormais une navbar flottante bleu nuit, arrondie et centrée, avec logo ZenaPay, navigation active identifiable, sélecteur FR/AR et menu hamburger mobile accessible. Le bouton Contact n’est pas une CTA jaune ; il reste accessible depuis l’assistance du footer.
- `components/public/public-home.tsx` présente un hero plus large et plus proche de la maquette : fond bleu nuit profond, halo orbital, scène Express/Standard en profondeur, alternance automatique, CTA doré et secondaire, métriques limitées aux éléments déjà confirmés (`02`, `+235`, `01`). Le comportement `prefers-reduced-motion` est conservé.
- `components/public/public-ui.tsx` renforce le design system partagé : surfaces premium, ombres douces, accents or/bleu, hiérarchie Inter avec fallback sans-serif, titres semi-épais et motifs futuristes discrets.
- `public-card-visual.tsx` conserve des cartes neutres sans réseau de paiement, partenaire, PAN, CVV, vrai nom ou donnée client ; les libellés de cartes restent bilingues.
- Les poids typographiques excessifs ont été retirés de l’ensemble des composants publics afin de respecter la hiérarchie demandée : H1/H2 semiBold, H3 medium, paragraphes regular et boutons medium.
- Offres, Services, À propos, Contact, FAQ et les trois pages légales réutilisent le même langage visuel partagé, sans suppression de leurs contenus fiables, de la recherche FAQ, des CTA ou du périmètre institutionnel.

### Validation de cette passe

- `pnpm check` : réussi.
- `pnpm test -- --run` : 12 fichiers et 69 tests réussis.
- `pnpm build` : réussi (`dist/index.js` généré).
- `git diff --check` : réussi.
- Captures Web réalisées sur `/`, `/offres`, `/services`, `/a-propos`, `/contact`, `/faq`, `/mentions-legales` et `/cgu` en desktop `1440×900`, mobile `390×844`, ainsi que sur l’accueil en `360`, `430`, `768`, `1024` et `1920` pixels.
- Le contrôle navigateur FR/AR a confirmé le basculement vers `dir="rtl"` et `lang="ar"`, l’inversion cohérente de la navbar et du hero, la traduction des CTA, des cartes, des sections et du footer, sans débordement horizontal observé.
- Les captures blanches observées lors de la première capture groupée de plusieurs routes correspondent au bundling Metro transitoire ; les routes Services, FAQ et Mentions légales ont ensuite été recapturées individuellement et rendues correctement.

Restent hors livraison : le domaine HTTPS réel, les métadonnées SEO absolues définitives, les URL officielles App Store/Google Play, les tarifs et coordonnées confirmés, la recette native Android/iOS et les intégrations externes non raccordées.


## Organisation séparée des travaux restants — 24 décembre 2026

Les éléments encore ouverts sont désormais séparés par produit afin d’éviter de mélanger l’application mobile, la vitrine Web publique et la console Web d’administration.

### A. TODO restant — Application mobile

1. Effectuer la recette native Android et iOS sur appareil ou émulateur connecté : parcours français et arabe, RTL, tailles de texte, boutons, champs OTP/PIN, biométrie, écrans KYC, cartes, transactions et partage ou téléchargement des reçus PDF.
2. Vérifier sur appareils réels les performances, les permissions, les notifications, la caméra KYC, la biométrie locale et les comportements spécifiques Android/iOS.
3. Ajouter les liens officiels Google Play et Apple App Store dans les parcours concernés uniquement lorsque les publications seront réellement disponibles.
4. Rejouer les parcours mobiles après toute modification de la vitrine ou du shell partagé afin de confirmer qu’aucune route native n’est régressée.

### B. TODO restant — Application Web publique / vitrine

1. Déclarer le domaine HTTPS public réel.
2. Finaliser les métadonnées SEO absolues : titre, description, Open Graph, Twitter Card et URL canonique.
3. Activer le sitemap public indexable et finaliser `robots.txt` lorsque le domaine réel sera configuré.
4. Vérifier une dernière fois l’exclusion stricte de `/admin`, `/app`, `/auth` et `/api` de l’indexation publique.
5. Ajouter les liens officiels App Store, Google Play et les QR codes uniquement après confirmation des URL de publication.
6. Remplacer les informations encore indicatives par les tarifs, frais, plafonds, limites, coordonnées, canaux de support et noms d’équipe officiellement validés.
7. Réaliser, si nécessaire, une optimisation séparée du poids JavaScript initial, du TBT mobile, du LCP desktop et du chargement des ressources. Le baseline actuel reste documenté à environ 70 mobile et 73 desktop sur Lighthouse synthétique.

### C. TODO restant — Console Web admin

1. Finaliser les modules administrateur encore en préparation : transactions, packs/offres, support, paramètres et journal d’activité complet.
2. Raccorder les repositories et procédures serveur persistés lorsque chaque module sera validé.
3. Maintenir la protection du chemin admin, l’authentification, les permissions, la 2FA et les règles KYC existantes sans modification prématurée.
4. Effectuer une recette complète du parcours admin après activation de ces modules : filtres, pagination, décisions KYC, audit trail, URLs signées et contrôles `aal2`.

### D. Éléments transversaux — à traiter séparément

1. Raccorder et tester réellement les intégrations externes lorsqu’elles seront autorisées : WhatsApp Business, notifications e-mail transactionnelles, fournisseur de cartes virtuelles et services de recharge.
2. Ne déclarer aucune intégration comme livrée avant les tests réels et la configuration des secrets correspondants.
3. Préparer les diagrammes produit, d’architecture, de flux et éventuellement UML. Le cahier des charges, le business plan et le Business Model Canvas sont déjà considérés comme réalisés.
4. Ne créer aucune nouvelle table, colonne, migration ou politique RLS sans SQL complet et approbation écrite préalable.

Les éléments déjà terminés — refonte de la vitrine, responsive, FR/AR RTL Web, navbar, menu mobile, FAQ, pages légales, contrôles automatisés et synchronisation GitHub — restent clôturés et ne doivent pas être repris inutilement.


## Validation des lots mobiles — multilingue, biométrie et KYC — 24 décembre 2026

Les contrôles statiques et contractuels des trois lots sélectionnés ont été réalisés.

- Multilingue mobile : la racine applique `dir="rtl"` et `lang="ar"` en arabe, et `dir="ltr"` et `lang="fr"` en français. Les formats FCFA, dates, messages backend, badges KYC et textes de sécurité disposent de tests FR/AR.
- Biométrie et sécurité locale : le PIN est limité à six chiffres, stocké via SecureStore avec `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, et la biométrie locale utilise Expo LocalAuthentication. La biométrie n’est pas acceptée comme preuve step-up côté serveur ; le serveur exige le PIN pour les actions sensibles. Les libellés de disponibilité biométrique sont désormais localisés dans l’écran Sécurité.
- Parcours KYC : les quatre étapes sont présentes — données personnelles, adresse, données de la pièce et photos prises avec la caméra. La galerie n’est pas utilisée, le recto-verso est demandé pour les documents concernés, le selfie est obligatoire et les états pending/rejected/approved sont couverts par le contrat mobile. La création et la recharge de carte restent bloquées côté serveur tant que le KYC n’est pas `verified`.
- Validation automatisée : `pnpm check`, `pnpm test -- --run` et `git diff --check` réussis ; 13 fichiers de tests et 76 tests réussis.

Reste à réaliser sur appareil ou émulateur Android/iOS : la recette visuelle et fonctionnelle réelle, les permissions caméra/biométrie/notifications, l’authentification Face ID/empreinte, les comportements spécifiques aux plateformes, les débordements RTL/LTR et le parcours KYC avec de vraies captures caméra. Aucun accès à un appareil natif n’a été simulé comme validation réelle.


## Validation des lots mobiles — caméra, interface, notifications et stabilité — 24 décembre 2026

Les lots 5 à 8 ont été audités et renforcés dans le code.

- Caméra et permissions : le parcours KYC demande la permission caméra avant chaque capture, utilise uniquement `launchCameraAsync` pour les justificatifs et gère désormais les refus ainsi que les exceptions natives avec un message bilingue. La sélection depuis la galerie reste interdite pour le KYC. La photo de profil conserve, séparément, l’utilisation autorisée de la galerie.
- Interface mobile : les écrans principaux contrôlés utilisent des `ScrollView`, des conteneurs flexibles, `minWidth: 0`, `numberOfLines` et des états adaptés aux petits écrans. Les contrôles automatisés couvrent l’accueil, les cartes et l’activité.
- Notifications : le bouton du profil demande désormais la permission système via Expo Notifications au lieu de modifier uniquement un état visuel local. Le plugin Expo et la permission Android `POST_NOTIFICATIONS` sont déclarés. Les libellés de refus sont bilingues.
- Notifications serveur : FCM/APNs, l’enregistrement du token, les retries idempotents et WhatsApp restent explicitement en attente d’un raccordement externe confirmé ; aucune notification push réelle n’est présentée comme déjà livrée.
- Stabilité : les requêtes mobiles conservent des politiques de retry/staleTime adaptées, les états de chargement et d’erreur sont présents sur les écrans contrôlés, et la caméra ainsi que les mutations importantes disposent de retours utilisateur.
- Validation automatisée : `pnpm check`, `pnpm test -- --run` et `git diff --check` réussis ; 14 fichiers de tests et 82 tests réussis.

Reste à effectuer sur Android et iOS réels ou émulateurs : validation visuelle de toutes les tailles d’écran, test effectif des permissions caméra et notifications, test Face ID/empreinte, vérification du comportement en réseau instable, mesure du temps de démarrage et de navigation, et test de bout en bout des notifications après raccordement FCM/APNs. La permission système locale est préparée, mais le push serveur n’est pas encore raccordé.
