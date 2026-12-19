import Constants from "expo-constants";
import { Head } from "expo-router/head";
import { Platform } from "react-native";
import { useLanguage } from "@/lib/app-preferences";
import { usePathname } from "expo-router";

const publicRoutes: Record<string, { title: string; titleAr: string; description: string; descriptionAr: string }> = {
  "/": {
    title: "ZenaPay — Cartes virtuelles et recharges Mobile Money au Tchad",
    titleAr: "ZenaPay — البطاقات الافتراضية والشحن عبر الهاتف في تشاد",
    description: "Découvrez les cartes virtuelles Express et Standard de ZenaPay et les recharges Mobile Money avec un numéro tchadien +235.",
    descriptionAr: "اكتشف بطاقات ZenaPay الافتراضية إكسبريس وستاندرد والشحن عبر الأموال عبر الهاتف باستخدام رقم تشادي +235.",
  },
  "/offres": {
    title: "Offres Express et Standard — ZenaPay",
    titleAr: "عروض إكسبريس وستاندرد — ZenaPay",
    description: "Comparez les offres de cartes virtuelles Express et Standard de ZenaPay avant de choisir.",
    descriptionAr: "قارن بين عروض ZenaPay للبطاقات الافتراضية إكسبريس وستاندرد قبل الاختيار.",
  },
  "/services": {
    title: "Services ZenaPay — Cartes virtuelles et Mobile Money",
    titleAr: "خدمات ZenaPay — البطاقات الافتراضية والأموال عبر الهاتف",
    description: "Les services ZenaPay : cartes virtuelles, recharges Mobile Money +235 et parcours de sécurité.",
    descriptionAr: "خدمات ZenaPay: البطاقات الافتراضية والشحن عبر الهاتف +235 ومسار الأمان.",
  },
  "/a-propos": {
    title: "À propos de ZenaPay — Une plateforme pensée pour le Tchad",
    titleAr: "عن ZenaPay — منصة مصممة لتشاد",
    description: "Découvrez la vision, le positionnement technique et l’ancrage tchadien de ZenaPay.",
    descriptionAr: "اكتشف رؤية ZenaPay وتموضعها التقني وحضورها في تشاد.",
  },
  "/contact": {
    title: "Contact et assistance — ZenaPay",
    titleAr: "الاتصال والمساعدة — ZenaPay",
    description: "Trouvez le bon parcours d’assistance ZenaPay sans exposer vos informations sensibles.",
    descriptionAr: "اعثر على مسار مساعدة ZenaPay المناسب دون كشف معلوماتك الحساسة.",
  },
  "/faq": {
    title: "FAQ ZenaPay — Cartes, recharges et sécurité",
    titleAr: "الأسئلة الشائعة في ZenaPay — البطاقات والشحن والأمان",
    description: "Consultez les réponses ZenaPay sur les cartes Express et Standard, les recharges, le KYC et la sécurité.",
    descriptionAr: "راجع إجابات ZenaPay حول بطاقات إكسبريس وستاندرد والشحن والتحقق من الهوية والأمان.",
  },
  "/mentions-legales": {
    title: "Mentions légales — ZenaPay",
    titleAr: "المعلومات القانونية — ZenaPay",
    description: "Cadre informatif et positionnement de la plateforme technique ZenaPay.",
    descriptionAr: "الإطار المعلوماتي وتموضع منصة ZenaPay التقنية.",
  },
  "/politique-confidentialite": {
    title: "Politique de confidentialité — ZenaPay",
    titleAr: "سياسة الخصوصية — ZenaPay",
    description: "Principes de protection des comptes, des données KYC et des opérations ZenaPay.",
    descriptionAr: "مبادئ حماية الحسابات وبيانات التحقق من الهوية وعمليات ZenaPay.",
  },
  "/cgu": {
    title: "Conditions d’utilisation — ZenaPay",
    titleAr: "شروط الاستخدام — ZenaPay",
    description: "Périmètre informatif et règles essentielles d’utilisation de ZenaPay.",
    descriptionAr: "النطاق المعلوماتي والقواعد الأساسية لاستخدام ZenaPay.",
  },
};

function normalizeOrigin(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

export function getConfiguredPublicOrigin(): string {
  const extra = Constants.expoConfig?.extra as { publicSiteUrl?: unknown } | undefined;
  return normalizeOrigin(extra?.publicSiteUrl);
}

export function PublicSeo() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const page = publicRoutes[pathname];
  const origin = getConfiguredPublicOrigin();
  const indexable = Boolean(page && origin);
  const title = page ? (language === "ar" ? page.titleAr : page.title) : "ZenaPay";
  const description = page ? (language === "ar" ? page.descriptionAr : page.description) : "ZenaPay";
  const canonical = indexable ? `${origin}${pathname === "/" ? "" : pathname}` : "";
  const logoUrl = normalizeOrigin((Constants.expoConfig?.extra as { logoUrl?: unknown } | undefined)?.logoUrl);

  if (Platform.OS !== "web") return null;
  return <Head>
    <title>{title}</title>
    <meta name="description" content={description} />
    <meta name="robots" content={indexable ? "index,follow" : "noindex,nofollow"} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="ZenaPay" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:locale" content={language === "ar" ? "ar_TD" : "fr_TD"} />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    {logoUrl ? <meta property="og:image" content={logoUrl} /> : null}
    {canonical ? <link rel="canonical" href={canonical} /> : null}
    {canonical ? <meta property="og:url" content={canonical} /> : null}
  </Head>;
}
