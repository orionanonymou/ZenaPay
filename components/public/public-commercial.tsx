import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Image, ScrollView, Text, TextInput, View } from "react-native";

import { BrandMark, colors, GlowAccent, MotionPressable, StaggeredEntrance } from "@/components/tchadpay-ui";
import { formatCfa, formatNumber } from "@/lib/tchadpay-data";
import { useLanguage, useT, ltrStyle } from "@/lib/app-preferences";
import { PublicShell } from "@/components/public/public-shell";

type Product = "Express" | "Standard";

type Offer = {
  product: Product;
  duration: string;
  durationAr: string;
  fee: number;
  monthlyLimit: number;
  depositLimit: number;
  description: string;
  descriptionAr: string;
  accent: string;
  image: number;
};

const offers: Offer[] = [
  {
    product: "Express",
    duration: "1 mois",
    durationAr: "شهر واحد",
    fee: 800,
    monthlyLimit: 10_000_000,
    depositLimit: 5_000_000,
    description: "Pour les paiements courants, les essais et les abonnements ponctuels.",
    descriptionAr: "للمدفوعات اليومية والتجارب والاشتراكات المؤقتة.",
    accent: colors.orange,
    image: require("@/assets/zenapay/card-express.jpeg"),
  },
  {
    product: "Standard",
    duration: "3 mois",
    durationAr: "3 أشهر",
    fee: 1_200,
    monthlyLimit: 10_000_000,
    depositLimit: 5_000_000,
    description: "Pour les abonnements réguliers et les usages internationaux planifiés.",
    descriptionAr: "للاشتراكات المنتظمة والاستخدامات الدولية المخطط لها.",
    accent: colors.blue,
    image: require("@/assets/zenapay/card-standard.jpeg"),
  },
];

const serviceItems = [
  {
    icon: "▣",
    title: "Cartes virtuelles",
    titleAr: "البطاقات الافتراضية",
    body: "Choisissez Express ou Standard, puis consultez votre carte et ses informations protégées depuis l’application.",
    bodyAr: "اختر إكسبريس أو ستاندرد، ثم راجع بطاقتك ومعلوماتها المحمية من التطبيق.",
    tone: colors.blue,
  },
  {
    icon: "＋",
    title: "Recharges Mobile Money",
    titleAr: "الشحن عبر الأموال عبر الهاتف",
    body: "Rechargez votre carte avec un numéro tchadien +235. Le montant et les frais estimés sont présentés avant confirmation.",
    bodyAr: "اشحن بطاقتك باستخدام رقم تشادي +235. يظهر المبلغ والرسوم التقديرية قبل التأكيد.",
    tone: colors.orange,
  },
  {
    icon: "◇",
    title: "Contrôles de sécurité",
    titleAr: "ضوابط الأمان",
    body: "KYC avant l’accès aux cartes, code PIN à 6 chiffres, biométrie locale et sessions protégées.",
    bodyAr: "التحقق من الهوية قبل الوصول إلى البطاقات، ورمز PIN من 6 أرقام، والقياسات الحيوية المحلية والجلسات المحمية.",
    tone: colors.green,
  },
];

function PublicNumber({ children }: { children: string }) {
  return <Text style={[{ writingDirection: "ltr", textAlign: "left" }, ltrStyle]}>{children}</Text>;
}

function Metric({ label, value, tone = colors.text }: { label: string; value: string; tone?: string }) {
  return (
    <View style={{ flex: 1, minWidth: 125, padding: 13, borderRadius: 15, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border }}>
      <Text style={{ color: colors.muted, fontSize: 10, fontWeight: "800" }}>{label}</Text>
      <Text style={{ color: tone, fontSize: 15, fontWeight: "900", marginTop: 5 }}><PublicNumber>{value}</PublicNumber></Text>
    </View>
  );
}

function OfferCard({ offer, selected, onSelect }: { offer: Offer; selected: boolean; onSelect: () => void }) {
  const t = useT();
  return (
    <MotionPressable onPress={onSelect} accessibilityRole="button" style={{ flex: 1, minWidth: 290, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 2, borderColor: selected ? offer.accent : colors.border, overflow: "hidden" }}>
      <View style={{ height: 138, backgroundColor: colors.navy, position: "relative", justifyContent: "center", alignItems: "center" }}>
        <Image source={offer.image} resizeMode="cover" style={{ width: "84%", height: 108, borderRadius: 15, transform: [{ rotate: offer.product === "Express" ? "-4deg" : "4deg" }] }} />
        <View style={{ position: "absolute", top: 12, right: 12, backgroundColor: offer.accent, borderRadius: 100, paddingHorizontal: 10, paddingVertical: 6 }}><Text style={{ color: colors.navy, fontSize: 10, fontWeight: "900" }}>{offer.product}</Text></View>
      </View>
      <View style={{ padding: 18 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 20, fontWeight: "900" }}>{t("Carte", "بطاقة")} {offer.product}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{t("Durée : ", "المدة: ")}<PublicNumber>{t(offer.duration, offer.durationAr)}</PublicNumber></Text></View>
          <View style={{ width: 25, height: 25, borderRadius: 13, borderWidth: 1.5, borderColor: selected ? offer.accent : colors.border, alignItems: "center", justifyContent: "center" }}>{selected ? <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: offer.accent }} /> : null}</View>
        </View>
        <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 14 }}>{t(offer.description, offer.descriptionAr)}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 17 }}>
          <Metric label={t("Frais indicatifs", "الرسوم التقديرية")} value={`${formatNumber(offer.fee)} FCFA`} tone={offer.accent} />
          <Metric label={t("Recharge / mois", "الشحن / شهرياً")} value={`${formatNumber(offer.monthlyLimit)} FCFA`} />
          <Metric label={t("Limite de dépôt", "حد الإيداع")} value={`${formatNumber(offer.depositLimit)} FCFA`} />
        </View>
      </View>
    </MotionPressable>
  );
}

function RechargeSimulator() {
  const t = useT();
  const { language } = useLanguage();
  const [amount, setAmount] = useState("25000");
  const numericAmount = Math.max(0, Number(amount.replace(/\D/g, "")) || 0);
  const fee = Math.round(numericAmount * 0.03);
  const total = numericAmount + fee;
  const formatted = (value: number) => formatCfa(value, language);

  return (
    <View style={{ marginTop: 24, backgroundColor: colors.navy, borderRadius: 24, padding: 22, overflow: "hidden", position: "relative" }}>
      <GlowAccent color={colors.orange} />
      <View style={{ zIndex: 1 }}>
        <Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1.1 }}>{t("SIMULATEUR INDICATIF", "محاكاة تقديرية")}</Text>
        <Text style={{ color: colors.white, fontSize: 24, fontWeight: "900", marginTop: 8 }}>{t("Estimez le coût d’une recharge", "قدّر تكلفة الشحن")}</Text>
        <Text style={{ color: "#C9D3EA", fontSize: 13, lineHeight: 20, marginTop: 8 }}>{t("Saisissez un montant en FCFA. Cette simulation est indicative et ne remplace pas le récapitulatif affiché dans l’application.", "أدخل مبلغاً بالفرنك الإفريقي. هذه المحاكاة تقديرية ولا تحل محل الملخص المعروض في التطبيق.")}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 20, alignItems: "flex-end" }}>
          <View style={{ flex: 1, minWidth: 210 }}><Text style={{ color: "#C9D3EA", fontSize: 11, fontWeight: "800", marginBottom: 7 }}>{t("Montant de la recharge", "مبلغ الشحن")}</Text><TextInput value={amount} onChangeText={(value) => setAmount(value.replace(/\D/g, "").slice(0, 9))} keyboardType="numeric" inputMode="numeric" placeholder="25000" placeholderTextColor="#8E9BB7" style={{ height: 50, borderRadius: 14, backgroundColor: colors.white, color: colors.text, paddingHorizontal: 15, fontSize: 17, fontWeight: "900", writingDirection: "ltr", textAlign: "left" }} /></View>
          <View style={{ flex: 1, minWidth: 210, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 15, padding: 14 }}><View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}><Text style={{ color: "#C9D3EA", fontSize: 12 }}>{t("Commission estimée", "العمولة التقديرية")}</Text><Text style={{ color: colors.orange, fontSize: 13, fontWeight: "900" }}><PublicNumber>{formatted(fee)}</PublicNumber></Text></View><View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10, marginTop: 9 }}><Text style={{ color: colors.white, fontSize: 13, fontWeight: "900" }}>{t("Débit estimé", "الخصم التقديري")}</Text><Text style={{ color: colors.white, fontSize: 16, fontWeight: "900" }}><PublicNumber>{formatted(total)}</PublicNumber></Text></View></View>
        </View>
        <Text style={{ color: "#AAB8D6", fontSize: 11, lineHeight: 17, marginTop: 14 }}>{t("Hypothèse d’affichage : commission indicative de 3 %. Le barème final est affiché avant chaque confirmation.", "افتراض العرض: عمولة تقديرية بنسبة 3٪. تظهر التعرفة النهائية قبل كل تأكيد.")}</Text>
      </View>
    </View>
  );
}

export function OffersPage() {
  const router = useRouter();
  const t = useT();
  const [selected, setSelected] = useState<Product>("Express");
  const selectedOffer = useMemo(() => offers.find((offer) => offer.product === selected) ?? offers[0], [selected]);

  return <PublicShell><ScrollView contentContainerStyle={{ paddingBottom: 30 }}><View style={{ width: "100%", maxWidth: 1180, alignSelf: "center", paddingHorizontal: 24 }}>
    <StaggeredEntrance style={{ marginTop: 38 }}><View style={{ backgroundColor: colors.navy, borderRadius: 28, padding: 28, overflow: "hidden", position: "relative" }}><GlowAccent /><View style={{ maxWidth: 720, zIndex: 1 }}><Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1.2 }}>{t("OFFRES VIRTUELLES ZENAPAY", "عروض ZenaPay الافتراضية")}</Text><Text style={{ color: colors.white, fontSize: 38, lineHeight: 45, fontWeight: "900", marginTop: 12 }}>{t("Deux cartes. Un parcours clair.", "بطاقتان. مسار واضح.")}</Text><Text style={{ color: "#C9D3EA", fontSize: 15, lineHeight: 24, marginTop: 12 }}>{t("Express pour aller à l’essentiel, Standard pour installer vos usages dans la durée. Les conditions sont présentées avant votre décision.", "إكسبريس للاستخدام الأساسي، وستاندرد لاستخداماتك طويلة المدى. تظهر الشروط قبل اتخاذ قرارك.")}</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 20 }}><MotionPressable onPress={() => router.push("/auth/login" as never)} style={{ backgroundColor: colors.orange, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 }}><Text style={{ color: colors.navy, fontSize: 13, fontWeight: "900" }}>{t("Créer mon compte", "إنشاء حسابي")}</Text></MotionPressable><MotionPressable onPress={() => router.push("/services" as never)} style={{ borderWidth: 1, borderColor: "rgba(255,255,255,0.35)", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 }}><Text style={{ color: colors.white, fontSize: 13, fontWeight: "900" }}>{t("Voir les services", "عرض الخدمات")}</Text></MotionPressable></View></View></View></StaggeredEntrance>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 22 }}>{offers.map((offer) => <OfferCard key={offer.product} offer={offer} selected={selected === offer.product} onSelect={() => setSelected(offer.product)} />)}</View>
    <View style={{ marginTop: 22, backgroundColor: colors.orangeSoft, borderRadius: 17, padding: 15, borderWidth: 1, borderColor: "#F7D39A" }}><Text style={{ color: "#895B0B", fontSize: 12, lineHeight: 19 }}>{t("Important : les frais, plafonds et limites affichés sont indicatifs. Le récapitulatif contractuel de l’application fait foi avant la création ou la recharge.", "مهم: الرسوم والحدود المعروضة تقديرية. الملخص التعاقدي داخل التطبيق هو المرجع قبل إنشاء البطاقة أو شحنها.")}</Text></View>
    <RechargeSimulator />
    <View style={{ marginTop: 26, padding: 20, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}><Text style={{ color: colors.text, fontSize: 18, fontWeight: "900" }}>{t("Un parcours pensé pour votre sécurité", "مسار مصمم لأمانك")}</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 16 }}>{["KYC validé avant la carte", "PIN et biométrie locale", "+235 pour le Mobile Money"].map((label, index) => <View key={label} style={{ flex: 1, minWidth: 190, flexDirection: "row", gap: 8, alignItems: "center" }}><View style={{ width: 25, height: 25, borderRadius: 13, backgroundColor: colors.greenSoft, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.green, fontWeight: "900" }}>{index + 1}</Text></View><Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700" }}>{t(label, ["التحقق من الهوية قبل البطاقة", "PIN والقياسات الحيوية المحلية", "+235 للأموال عبر الهاتف"][index])}</Text></View>)}</View></View>
    <View style={{ alignItems: "center", paddingVertical: 30 }}><BrandMark /><Text style={{ color: colors.muted, fontSize: 11, marginTop: 10 }}>{t("Simple, sécurisé et lisible avant chaque décision.", "بسيط وآمن وواضح قبل كل قرار.")}</Text></View>
  </View></ScrollView></PublicShell>;
}

export function ServicesPage() {
  const router = useRouter();
  const t = useT();
  return <PublicShell><ScrollView contentContainerStyle={{ paddingBottom: 30 }}><View style={{ width: "100%", maxWidth: 1180, alignSelf: "center", paddingHorizontal: 24 }}>
    <StaggeredEntrance style={{ marginTop: 38 }}><View style={{ backgroundColor: colors.surface, borderRadius: 28, borderWidth: 1, borderColor: colors.border, padding: 28, overflow: "hidden", position: "relative" }}><GlowAccent color={colors.blue} /><View style={{ maxWidth: 760, zIndex: 1 }}><Text style={{ color: colors.blue, fontSize: 11, fontWeight: "900", letterSpacing: 1.2 }}>{t("SERVICES ZENAPAY", "خدمات ZenaPay")}</Text><Text style={{ color: colors.text, fontSize: 38, lineHeight: 45, fontWeight: "900", marginTop: 12 }}>{t("Tout ce qu’il faut pour payer sereinement.", "كل ما تحتاجه للدفع بأمان.")}</Text><Text style={{ color: colors.muted, fontSize: 15, lineHeight: 24, marginTop: 12 }}>{t("Une plateforme technique centrée sur les cartes virtuelles, le rechargement Mobile Money et la sécurité de chaque étape.", "منصة تقنية تركز على البطاقات الافتراضية والشحن عبر الأموال عبر الهاتف وأمان كل خطوة.")}</Text></View></View></StaggeredEntrance>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 22 }}>{serviceItems.map((item) => <View key={item.title} style={{ flex: 1, minWidth: 250, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 19 }}><View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: item.tone === colors.orange ? colors.orangeSoft : item.tone === colors.green ? colors.greenSoft : colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Text style={{ color: item.tone, fontSize: 22, fontWeight: "900" }}>{item.icon}</Text></View><Text style={{ color: colors.text, fontSize: 16, fontWeight: "900", marginTop: 14 }}>{t(item.title, item.titleAr)}</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 20, marginTop: 7 }}>{t(item.body, item.bodyAr)}</Text></View>)}</View>
    <View style={{ marginTop: 24, flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "stretch" }}><View style={{ flex: 1, minWidth: 290, backgroundColor: colors.navy, borderRadius: 22, padding: 21 }}><Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1 }}>{t("COMMENT ÇA MARCHE", "كيف يعمل؟")}</Text><Text style={{ color: colors.white, fontSize: 21, fontWeight: "900", marginTop: 9 }}>{t("Un parcours en trois temps", "مسار من ثلاث مراحل")}</Text>{[["01", "Vérifier", "تحقق", "Complétez le KYC demandé avant toute création ou recharge.", "أكمل التحقق المطلوب قبل الإنشاء أو الشحن."], ["02", "Choisir", "اختر", "Sélectionnez Express ou Standard selon votre besoin.", "اختر إكسبريس أو ستاندرد وفق احتياجك."], ["03", "Utiliser", "استخدم", "Rechargez via +235 et suivez vos opérations dans l’application.", "اشحن عبر +235 وتابع عملياتك داخل التطبيق."]].map(([number, title, titleAr, body, bodyAr]) => <View key={number} style={{ flexDirection: "row", gap: 12, marginTop: 18 }}><Text style={[{ color: colors.orange, fontSize: 16, fontWeight: "900", width: 28 }, ltrStyle]}>{number}</Text><View style={{ flex: 1 }}><Text style={{ color: colors.white, fontSize: 13, fontWeight: "900" }}>{t(title, titleAr)}</Text><Text style={{ color: "#C9D3EA", fontSize: 11, lineHeight: 17, marginTop: 3 }}>{t(body, bodyAr)}</Text></View></View>)}</View><View style={{ flex: 1, minWidth: 290, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 21 }}><Text style={{ color: colors.text, fontSize: 19, fontWeight: "900" }}>{t("Notifications et assistance", "الإشعارات والمساعدة")}</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 21, marginTop: 9 }}>{t("Recevez les informations utiles liées à vos opérations et utilisez les parcours d’assistance prévus par ZenaPay.", "استلم المعلومات المفيدة المتعلقة بعملياتك واستخدم مسارات المساعدة التي توفرها ZenaPay.")}</Text><View style={{ gap: 10, marginTop: 17 }}>{["Alertes d’opération", "Confirmation de recharge", "Support et FAQ"].map((label, index) => <View key={label} style={{ flexDirection: "row", gap: 9, alignItems: "center" }}><Text style={{ color: colors.green, fontSize: 16 }}>✓</Text><Text style={{ color: colors.text, fontSize: 12, fontWeight: "700" }}>{t(label, ["تنبيهات العمليات", "تأكيد الشحن", "الدعم والأسئلة الشائعة"][index])}</Text></View>)}</View><Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 17 }}>{t("Les intégrations de notification externes (WhatsApp Business, e-mail transactionnel) seront déclarées disponibles uniquement après raccordement et tests réels.", "لن يتم إعلان تكاملات الإشعارات الخارجية (واتساب للأعمال والبريد الإلكتروني للعمليات) متاحة إلا بعد الربط والاختبارات الفعلية.")}</Text></View></View>
    <View style={{ marginTop: 24, backgroundColor: colors.blueSoft, borderRadius: 19, padding: 18, borderWidth: 1, borderColor: "#C9D8FF" }}><Text style={{ color: colors.blue, fontSize: 14, fontWeight: "900" }}>{t("Un périmètre volontairement clair", "نطاق واضح عمداً")}</Text><Text style={{ color: colors.text, fontSize: 12, lineHeight: 19, marginTop: 6 }}>{t("ZenaPay facilite l’accès aux cartes virtuelles et aux recharges Mobile Money +235. La plateforme agit comme un distributeur technique et ne conserve pas les fonds des clients.", "تسهّل ZenaPay الوصول إلى البطاقات الافتراضية والشحن عبر الأموال عبر الهاتف +235. تعمل المنصة كموزع تقني ولا تحتفظ بأموال العملاء.")}</Text></View>
    <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, flexWrap: "wrap", marginTop: 25 }}><MotionPressable onPress={() => router.push("/offres" as never)} style={{ backgroundColor: colors.navy, borderRadius: 14, paddingHorizontal: 17, paddingVertical: 12 }}><Text style={{ color: colors.white, fontSize: 13, fontWeight: "900" }}>{t("Comparer les cartes", "مقارنة البطاقات")}</Text></MotionPressable><MotionPressable onPress={() => router.push("/auth/login" as never)} style={{ backgroundColor: colors.orange, borderRadius: 14, paddingHorizontal: 17, paddingVertical: 12 }}><Text style={{ color: colors.navy, fontSize: 13, fontWeight: "900" }}>{t("Accéder à ZenaPay", "الدخول إلى ZenaPay")}</Text></MotionPressable></View>
  </View></ScrollView></PublicShell>;
}
