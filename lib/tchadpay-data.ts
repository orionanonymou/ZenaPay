export type CardType = "Standard" | "Express";
export type CardStatus = "active" | "frozen";
export type TransactionType = "topup" | "card_creation" | "subscription";

export type VirtualCard = {
  id: string;
  providerCardId?: string;
  type: CardType;
  last4: string;
  balance: number;
  expiry: string;
  status: CardStatus;
  holder: string;
};

export type Transaction = {
  id: string;
  type: TransactionType;
  label: string;
  date: string;
  amount: number;
  status: "Réussi" | "En attente";
  direction: "in" | "out";
};

export type Tutorial = {
  id: string;
  service: string;
  title: string;
  description: string;
  duration: string;
  color: string;
  steps: string[];
};

export const DEMO_USER = {
  firstName: "Amina",
  fullName: "Amina Mahamat",
  phone: "+235 66 42 18 90",
};

export const DEMO_CARD: VirtualCard = {
  id: "card_001",
  type: "Standard",
  last4: "4821",
  balance: 38500,
  expiry: "09/28",
  status: "active",
  holder: "AMINA MAHAMAT",
};

export const DEMO_CARDS: VirtualCard[] = [
  DEMO_CARD,
  { id: "card_002", type: "Express", last4: "1904", balance: 12000, expiry: "02/29", status: "active", holder: "AMINA MAHAMAT" },
  { id: "card_003", type: "Standard", last4: "7716", balance: 0, expiry: "11/28", status: "frozen", holder: "AMINA MAHAMAT" },
];

export const DEMO_TRANSACTIONS: Transaction[] = [
  { id: "tx_001", type: "topup", label: "Recharge Airtel Money", date: "Aujourd’hui, 10:42", amount: 25000, status: "Réussi", direction: "in" },
  { id: "tx_002", type: "subscription", label: "Spotify Premium", date: "Hier, 18:20", amount: 6500, status: "Réussi", direction: "out" },
  { id: "tx_003", type: "card_creation", label: "Création carte Standard", date: "12 juin 2026", amount: 1200, status: "Réussi", direction: "out" },
  { id: "tx_004", type: "topup", label: "Recharge Moov Money", date: "09 juin 2026", amount: 20000, status: "Réussi", direction: "in" },
  { id: "tx_005", type: "subscription", label: "Canva Pro", date: "02 juin 2026", amount: 4800, status: "Réussi", direction: "out" },
];

export const TUTORIALS: Tutorial[] = [
  {
    id: "snapchat",
    service: "Snapchat+",
    title: "Activer Snapchat+ en 3 minutes",
    description: "Le guide le plus simple pour utiliser votre carte sur Snapchat.",
    duration: "3 min",
    color: "#F3B447",
    steps: ["Ouvrez Snapchat et accédez à votre profil.", "Choisissez Snapchat+ puis le forfait souhaité.", "Saisissez les informations de votre carte ZenaPay.", "Validez et profitez immédiatement de votre abonnement."],
  },
  {
    id: "netflix",
    service: "Netflix",
    title: "Payer Netflix sans stress",
    description: "Les étapes pour activer ou renouveler votre abonnement.",
    duration: "4 min",
    color: "#D72B36",
    steps: ["Connectez-vous à votre compte Netflix.", "Ouvrez la page Compte puis Moyen de paiement.", "Ajoutez votre carte virtuelle ZenaPay.", "Vérifiez le renouvellement automatique."],
  },
  {
    id: "spotify",
    service: "Spotify",
    title: "Passer à Spotify Premium",
    description: "Écoutez votre musique sans interruption.",
    duration: "2 min",
    color: "#21B26B",
    steps: ["Ouvrez la page Premium de Spotify.", "Sélectionnez votre formule.", "Utilisez le numéro de carte affiché dans ZenaPay.", "Confirmez le paiement."],
  },
  {
    id: "canva",
    service: "Canva",
    title: "Canva Pro pour vos créations",
    description: "Activez les outils Pro pour vos projets et vos visuels.",
    duration: "3 min",
    color: "#7A63E8",
    steps: ["Accédez à Canva Pro depuis Canva.", "Choisissez un abonnement mensuel.", "Ajoutez votre carte ZenaPay comme moyen de paiement.", "Commencez votre projet avec les outils Pro."],
  },
  {
    id: "ads",
    service: "Facebook Ads",
    title: "Lancer une publicité Facebook",
    description: "Rechargez votre carte puis pilotez votre campagne.",
    duration: "5 min",
    color: "#3279E8",
    steps: ["Ouvrez le Gestionnaire de publicités.", "Ajoutez un moyen de paiement à votre compte.", "Saisissez les informations de votre carte.", "Définissez un petit budget et lancez votre campagne."],
  },
];

export type AppLanguage = "fr" | "ar";

export const formatNumber = (value: number, language: AppLanguage = "fr") =>
  // Les chiffres des montants restent latins et LTR en arabe pour éviter l’inversion
  // visuelle dans les cartes, reçus et listes d’opérations.
  value.toLocaleString("fr-FR");

export const formatCfa = (value: number, language: AppLanguage = "fr") =>
  language === "ar" ? `${formatNumber(value, language)} فرنك إفريقي` : `${formatNumber(value, language)} FCFA`;

export const formatShortCfa = (value: number, language: AppLanguage = "fr") =>
  language === "ar" ? `${formatNumber(value, language)} فرنك` : `${formatNumber(value, language)} F`;


export type Pack = {
  id: string;
  name: string;
  price: number;
  description: string;
  accent: string;
  features: string[];
  supportDays: number;
};

export const PACKS: Pack[] = [
  { id: "snapchat-facile", name: "Snapchat+ Facile", price: 3000, description: "La formule guidée pour activer Snapchat+ sans stress.", accent: "#F4A340", features: ["Carte virtuelle Express", "Tutoriel Snapchat+ pas à pas", "Support prioritaire pendant 7 jours"], supportDays: 7 },
  { id: "starter", name: "Starter international", price: 4500, description: "Une carte Standard et les guides essentiels pour commencer.", accent: "#1746A2", features: ["Carte virtuelle Standard", "Guides Netflix, Spotify et Canva", "Frais affichés avant chaque paiement"], supportDays: 3 },
  { id: "creator", name: "Creator Ads", price: 6500, description: "Pour les créateurs et petites entreprises qui lancent leurs campagnes.", accent: "#7A63E8", features: ["Carte virtuelle Standard", "Guide Facebook et TikTok Ads", "Support prioritaire pendant 7 jours"], supportDays: 7 },
];

export const FAQS = [
  { id: "faq-1", question: "Comment créer ma première carte ?", answer: "Ouvrez l’onglet Cartes, choisissez Standard ou Express, vérifiez le récapitulatif puis sélectionnez Airtel Money ou Moov Money. La carte est activée après confirmation du paiement." },
  { id: "faq-2", question: "Quels sont les frais de recharge ?", answer: "Une commission de 3 % est calculée sur chaque recharge. Le montant et les frais sont affichés séparément avant votre confirmation." },
  { id: "faq-3", question: "Puis-je utiliser la carte pour Netflix ?", answer: "Oui. Consultez le tutoriel Netflix pour suivre les étapes, puis utilisez les informations sécurisées de votre carte au moment du paiement." },
  { id: "faq-4", question: "Que faire si mon paiement échoue ?", answer: "Vérifiez le solde, l’état de la carte et la date d’expiration. Si le problème continue, conservez la référence de l’opération et contactez le support." },
  { id: "faq-5", question: "Comment geler ma carte ?", answer: "Dans Cartes, ouvrez les détails de la carte puis appuyez sur Geler la carte. Vous pourrez la dégeler à tout moment depuis le même écran." },
];
