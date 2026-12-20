import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useEffect, useState } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";

import { colors, GlowAccent, MotionPressable, StaggeredEntrance } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";
import { PublicDownload } from "@/components/public/public-download";
import { PublicCardVisual } from "@/components/public/public-card-visual";
import { PublicShell } from "@/components/public/public-shell";

function FloatingCard({ type, rotate, delay, compact = false, front = false }: { type: "Express" | "Standard"; rotate: number; delay: number; compact?: boolean; front?: boolean }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withTiming(1, { duration: 2600 + delay }), -1, true);
  }, [delay, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateZ: `${rotate}deg` }, { scale: front ? 1.04 : 0.94 }, { translateY: y.value * 12 - 6 }] }));
  return <Animated.View style={style}><PublicCardVisual compact={compact} front type={type} /></Animated.View>;
}

export function PublicHome() {
  const t = useT();
  const { language } = useLanguage();
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const rtl = language === "ar";
  const [activeCard, setActiveCard] = useState<"Express" | "Standard">("Express");
  const [messageIndex, setMessageIndex] = useState(0);
  const heroMessages = [
    ["Une expérience claire, pensée pour vos usages quotidiens.", "تجربة واضحة مصممة لاستخداماتك اليومية."],
    ["Deux cartes virtuelles, un parcours simple et sécurisé.", "بطاقتان افتراضيتان ومسار بسيط وآمن."],
    ["Rechargez avec votre numéro tchadien +235.", "اشحن باستخدام رقمك التشادي +235."],
  ] as const;
  useEffect(() => {
    const cardTimer = setInterval(() => setActiveCard((current) => current === "Express" ? "Standard" : "Express"), 4600);
    const messageTimer = setInterval(() => setMessageIndex((current) => (current + 1) % heroMessages.length), 3800);
    return () => { clearInterval(cardTimer); clearInterval(messageTimer); };
  }, [heroMessages.length]);
  return <PublicShell>
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={{ width: "100%", maxWidth: 1680, alignSelf: "center", paddingHorizontal: compact ? 16 : 28 }}>
        <StaggeredEntrance style={{ marginTop: 30 }}>
          <View style={{ minHeight: compact ? 760 : 640, borderRadius: 34, overflow: "hidden", backgroundColor: colors.navy, padding: compact ? 22 : 72, flexDirection: compact ? "column" : "row", flexWrap: "wrap", alignItems: "center", gap: compact ? 10 : 46, position: "relative" }}>
            <GlowAccent color={colors.orange} />
            <View pointerEvents="none" style={{ position: "absolute", width: compact ? 260 : 520, height: compact ? 260 : 520, borderRadius: 260, right: compact ? -150 : -190, top: compact ? 260 : -120, borderWidth: 1, borderColor: "rgba(76,196,235,0.22)" }} />
            <View pointerEvents="none" style={{ position: "absolute", width: compact ? 180 : 340, height: compact ? 180 : 340, borderRadius: 180, right: compact ? -95 : 90, top: compact ? 305 : -35, borderWidth: 1, borderColor: "rgba(244,163,64,0.2)" }} />
            <View pointerEvents="none" style={{ position: "absolute", width: "72%", height: 1, right: "5%", top: compact ? 420 : 180, backgroundColor: "rgba(76,196,235,0.14)", transform: [{ rotate: "-12deg" }] }} />
            <View style={{ flex: 1, width: "100%", minWidth: compact ? 0 : 310, maxWidth: 600, zIndex: 1 }}>
              <Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1.5 }}>{t("PLATEFORME FINTECH TCHADIENNE", "منصة التكنولوجيا المالية التشادية")}</Text>
              <Text style={{ color: colors.white, fontSize: compact ? 42 : 52, lineHeight: compact ? 48 : 58, fontWeight: "900", marginTop: 16 }}>{t("Votre argent, vos règles.", "أموالك، قواعدك.")}</Text>
              <Text style={{ color: "#C9D3EA", fontSize: 17, lineHeight: 27, marginTop: 17, maxWidth: 550 }}>{t("ZenaPay rend les paiements virtuels plus simples à comprendre : deux cartes, des recharges Mobile Money et une sécurité pensée pour le quotidien au Tchad.", "تجعل ZenaPay المدفوعات الافتراضية أسهل فهماً: بطاقتان وشحن عبر الأموال عبر الهاتف وأمان مصمم للحياة اليومية في تشاد.")}</Text>
              <StaggeredEntrance key={messageIndex} delay={120}><Text style={{ color: colors.orange, fontSize: 13, lineHeight: 20, fontWeight: "800", marginTop: 14 }}>{t(heroMessages[messageIndex][0], heroMessages[messageIndex][1])}</Text></StaggeredEntrance>
              <View style={{ flexDirection: rtl ? "row-reverse" : "row", flexWrap: "wrap", gap: 10, marginTop: 27 }}><MotionPressable onPress={() => { if (typeof document !== "undefined") document.getElementById("telecharger")?.scrollIntoView({ behavior: "smooth" }); }} accessibilityRole="button" accessibilityLabel={t("Être prévenu au lancement de ZenaPay", "احصل على إشعار عند إطلاق ZenaPay")} style={{ backgroundColor: colors.orange, borderRadius: 15, paddingHorizontal: 19, paddingVertical: 14 }}><Text style={{ color: colors.navy, fontSize: 13, fontWeight: "900" }}>{t("Être prévenu au lancement", "أبلغني عند الإطلاق")}</Text></MotionPressable><MotionPressable onPress={() => { if (typeof document !== "undefined") document.getElementById("mission")?.scrollIntoView({ behavior: "smooth" }); }} accessibilityRole="button" accessibilityLabel={t("Découvrir la mission de ZenaPay", "اكتشف مهمة ZenaPay")} style={{ borderWidth: 1, borderColor: "rgba(255,255,255,0.35)", borderRadius: 15, paddingHorizontal: 19, paddingVertical: 14 }}><Text style={{ color: colors.white, fontSize: 13, fontWeight: "900" }}>{t("Notre mission", "مهمتنا")}</Text></MotionPressable></View>
            </View>
            <View style={{ flex: 1, width: "100%", minWidth: compact ? 0 : 420, minHeight: compact ? 310 : 350, alignItems: "center", justifyContent: "center", zIndex: 1 }}><View style={{ width: "100%", maxWidth: 650, height: compact ? 290 : 350, alignItems: "center", justifyContent: "center", position: "relative" }}><View style={{ position: "absolute", top: compact ? 4 : 70, left: compact ? 8 : 0, zIndex: activeCard === "Express" ? 2 : 1 }}><FloatingCard compact={compact} front={activeCard === "Express"} type="Express" rotate={-8} delay={0} /></View><View style={{ position: "absolute", top: compact ? 142 : 28, right: compact ? 8 : 0, zIndex: activeCard === "Standard" ? 2 : 1 }}><FloatingCard compact={compact} front={activeCard === "Standard"} type="Standard" rotate={8} delay={500} /></View></View><Text style={{ color: "#AAB8D6", fontSize: 11, marginTop: 18 }}>{t(`${activeCard} mise en avant · Express · Standard · +235`, `${activeCard === "Express" ? "إكسبريس" : "ستاندرد"} في الواجهة · +235`)}</Text></View>
          </View>
        </StaggeredEntrance>

        <View nativeID="mission" style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 20 }}>{[["01", "Clarté", "وضوح", "Comprendre l’offre, les frais indicatifs et chaque étape avant d’utiliser l’application."], ["02", "Sécurité", "أمان", "Protéger les comptes, le KYC et les opérations avec des contrôles adaptés."], ["03", "Ancrage local", "حضور محلي", "Construire une expérience pensée pour les usages tchadiens et le numéro +235."]].map(([number, fr, ar, body]) => <View key={number} style={{ flex: 1, minWidth: 230, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 21, padding: 20 }}><Text style={{ color: colors.orange, fontSize: 12, fontWeight: "900" }}>{number}</Text><Text style={{ color: colors.text, fontSize: 18, fontWeight: "900", marginTop: 11 }}>{t(fr, ar)}</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 20, marginTop: 8 }}>{t(body, ["فهم العرض والرسوم التقديرية وكل مرحلة قبل استخدام التطبيق.", "حماية الحسابات والتحقق من الهوية والعمليات بضوابط مناسبة.", "بناء تجربة مصممة للاستخدامات التشادية والرقم +235."][Number(number) - 1])}</Text></View>)}</View>

        <View style={{ marginTop: 34, flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "stretch" }}><View style={{ flex: 1, minWidth: 300, backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 26 }}><Text style={{ color: colors.blue, fontSize: 11, fontWeight: "900", letterSpacing: 1.1 }}>{t("NOTRE VISION", "رؤيتنا")}</Text><Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "900", marginTop: 10 }}>{t("Une finance virtuelle plus lisible, plus locale, plus sûre.", "تمويل افتراضي أوضح وأكثر محلية وأماناً.")}</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 21, marginTop: 11 }}>{t("ZenaPay se positionne comme une plateforme technique et un distributeur de cartes virtuelles émises par un prestataire tiers. Le site explique ; l’application exécute les parcours personnels.", "تتموضع ZenaPay كمنصة تقنية وموزع للبطاقات الافتراضية الصادرة عن مزود خارجي. يشرح الموقع، بينما ينفذ التطبيق المسارات الشخصية.")}</Text></View><View style={{ flex: 1, minWidth: 300, backgroundColor: colors.navy, borderRadius: 24, padding: 26 }}><Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1.1 }}>{t("L’ÉQUIPE FONDATRICE", "الفريق المؤسس")}</Text><Text style={{ color: colors.white, fontSize: 24, lineHeight: 30, fontWeight: "900", marginTop: 10 }}>{t("Des rôles complémentaires autour d’une même mission.", "أدوار متكاملة حول مهمة واحدة.")}</Text><Text style={{ color: "#C9D3EA", fontSize: 13, lineHeight: 21, marginTop: 11 }}>{t("Produit, sécurité, opérations et relation utilisateur : l’équipe fondatrice structure ZenaPay autour de la confiance et de la simplicité. Les présentations nominatives seront publiées après validation officielle.", "المنتج والأمان والعمليات وعلاقة المستخدم: ينظم الفريق المؤسس ZenaPay حول الثقة والبساطة. سيتم نشر الأسماء بعد التحقق الرسمي.")}</Text></View></View>

        <View style={{ marginTop: 24, flexDirection: "row", flexWrap: "wrap", gap: 12 }}>{[["Cartes virtuelles", "البطاقات الافتراضية", "Express et Standard pour les paiements en ligne."], ["Mobile Money", "الأموال عبر الهاتف", "Recharge Mobile Money +235 — bientôt disponible."], ["Sécurité", "الأمان", "KYC, code PIN et biométrie locale."]].map(([fr, ar, body]) => <View key={fr} style={{ flex: 1, minWidth: 220, padding: 18, borderRadius: 19, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border }}><Text style={{ color: colors.text, fontSize: 15, fontWeight: "900" }}>{t(fr, ar)}</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 7 }}>{t(body, ["إكسبريس وستاندرد للمدفوعات عبر الإنترنت.", "الشحن عبر الأموال عبر الهاتف +235 — سيتوفر قريباً.", "التحقق من الهوية ورمز PIN والقياسات الحيوية المحلية."][(["Cartes virtuelles", "Mobile Money", "Sécurité"] as string[]).indexOf(fr)])}</Text></View>)}</View>
        <PublicDownload />
      </View>
    </ScrollView>
  </PublicShell>;
}
