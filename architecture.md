# Architecture et direction UI — ZenaPay

## Périmètre de cette refonte

La refonte est strictement visuelle. Les routes, requêtes tRPC, repositories Supabase, règles KYC, authentification téléphone/OTP/PIN/biométrie, sessions admin `aal2`, stockage privé et modèles de cartes restent inchangés.

## Direction visuelle retenue

- **Mouvement** : finance mobile éditoriale, avec surfaces en cartes, hiérarchie nette et micro-interactions calmes.
- **Principes** : lisibilité d’abord, densité maîtrisée, profondeur par l’espace et les rayons, feedback tactile immédiat.
- **Couleur** : réutilisation stricte des tokens ZenaPay existants (`navy`, `blue`, `orange`, `green`, `red`, fonds et bordures actuels). Aucun nouveau token chromatique n’est introduit.
- **Mise en page** : cartes modulaires espacées, bloc principal en tête, actions courtes regroupées et barre mobile inférieure flottante ; le Web conserve une composition fluide et large.
- **Signatures** : cartes de solde sombres avec motifs circulaires, cartes virtuelles réalistes avec puce/sans-contact, et accent orange réservé aux points d’attention et états positifs de marque.
- **Interaction** : chaque action importante compresse légèrement au toucher et déclenche un retour haptique natif quand la plateforme le permet. Le Web conserve la même réponse visuelle sans appel haptique.
- **Animation** : entrée étagée par fondu et translation verticale légère ; ressort court pour la compression des contrôles ; les futures modales, filtres et tiroirs devront suivre les mêmes ressorts sans animation bloquante.
- **Typographie** : hiérarchie existante conservée ; les chiffres sensibles, montants FCFA, OTP, PIN et numéros masqués restent présentés dans des blocs flexibles et lisibles en LTR comme en RTL.
- **Voix de marque** : claire, rassurante et directe. Les CTA restent orientés action, sans reformuler les contrats métier.
- **Marque** : le logo ZenaPay et les visuels Express/Standard fournis restent les actifs de référence ; aucune donnée de carte fictive supplémentaire n’est ajoutée par la couche UI.

## Fondation technique motion

`components/tchadpay-ui.tsx` centralise `MotionPressable` et `StaggeredEntrance`. Le premier fournit compression spring et haptique mobile ; le second fournit l’entrée progressive réutilisée par `ScreenContainer` et les blocs de l’accueil. `components/admin/admin-shell.tsx` réutilise la même fondation côté Web admin.

Les lots suivants doivent privilégier ces composants partagés plutôt que des animations locales. Toute animation doit rester compatible React Native Web et être désactivable implicitement lorsque la plateforme ne fournit pas le haptique.
