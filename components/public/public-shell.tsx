import { useRouter } from "expo-router";
import { PropsWithChildren } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";

import { BrandMark, colors, MotionPressable, StaggeredEntrance } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";

const links = [
  ["Accueil", "/"],
  ["Offres", "/offres"],
  ["Services", "/services"],
  ["À propos", "/a-propos"],
  ["FAQ", "/faq"],
  ["Contact", "/contact"],
] as const;

const arabicLabels: Record<string, string> = {
  Accueil: "الرئيسية",
  Offres: "العروض",
  Services: "الخدمات",
  "À propos": "من نحن",
  Contact: "اتصل بنا",
  FAQ: "الأسئلة الشائعة",
};

export function PublicShell({ children }: PropsWithChildren) {
  const router = useRouter();
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const rtl = language === "ar";
  const languageIcon = language === "fr" ? "🇫🇷" : "ع";

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, direction: rtl ? "rtl" : "ltr" }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
        <View style={{ width: "100%", maxWidth: 1680, alignSelf: "center", paddingHorizontal: 20, paddingTop: 14 }}>
          <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.97)", overflow: "hidden" }}>
          <View style={{ paddingHorizontal: compact ? 16 : 24, paddingVertical: compact ? 12 : 15, flexDirection: compact ? "column" : "row", alignItems: "center", gap: compact ? 8 : 18 }}>
            <View style={{ width: compact ? "100%" : "auto", flexShrink: 0, flexDirection: "row", alignItems: "center", justifyContent: compact ? "space-between" : "flex-start", gap: 18 }}>
              <MotionPressable onPress={() => router.push("/" as never)} accessibilityRole="link" accessibilityLabel={t("Accueil ZenaPay", "الصفحة الرئيسية لـ ZenaPay")}>
                <BrandMark />
              </MotionPressable>
              {compact ? <MotionPressable onPress={() => void setLanguage(language === "fr" ? "ar" : "fr")} style={{ width: 48, height: 38, borderRadius: 14, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }} accessibilityRole="button" accessibilityLabel={t("Changer la langue vers l’arabe", "تغيير اللغة إلى الفرنسية")}><Text style={{ color: colors.blue, fontSize: language === "fr" ? 19 : 16, fontWeight: "900" }}>{languageIcon}</Text></MotionPressable> : null}
            </View>
            {compact ? <View style={{ width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 6 }}>{links.map(([label, href]) => <MotionPressable key={href} onPress={() => router.push(href as never)} style={{ paddingVertical: 6, paddingHorizontal: 7 }} accessibilityRole="link" accessibilityLabel={t(label, arabicLabels[label])}><Text style={{ color: colors.text, fontSize: 12, fontWeight: "800", textAlign: "center" }}>{t(label, arabicLabels[label])}</Text></MotionPressable>)}</View> : <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1, minWidth: 0 }} contentContainerStyle={{ gap: 24, alignItems: "center", justifyContent: "center", flexGrow: 1 }}>{links.map(([label, href]) => <MotionPressable key={href} onPress={() => router.push(href as never)} style={{ paddingVertical: 8, paddingHorizontal: 4 }} accessibilityRole="link" accessibilityLabel={t(label, arabicLabels[label])}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800", textAlign: "center" }}>{t(label, arabicLabels[label])}</Text></MotionPressable>)}</ScrollView>}
            {!compact ? <MotionPressable onPress={() => void setLanguage(language === "fr" ? "ar" : "fr")} style={{ width: 48, height: 38, borderRadius: 14, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }} accessibilityRole="button" accessibilityLabel={t("Changer la langue vers l’arabe", "تغيير اللغة إلى الفرنسية")}><Text style={{ color: colors.blue, fontSize: language === "fr" ? 19 : 16, fontWeight: "900" }}>{languageIcon}</Text></MotionPressable> : null}
          </View>
          </View>
        </View>
        <StaggeredEntrance delay={80} distance={18}>{children}</StaggeredEntrance>
        <View style={{ width: "100%", maxWidth: 1540, alignSelf: "center", paddingHorizontal: 28, paddingTop: 56 }}>
          <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 22, flexDirection: "row", flexWrap: "wrap", gap: 24, justifyContent: "space-between" }}>
            <View style={{ maxWidth: 310 }}><BrandMark /><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 12 }}>{t("Simple. Sécurisé. Paiements en ligne.", "بسيط. آمن. مدفوعات عبر الإنترنت.")}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 9 }}>{t("Recharges Mobile Money · +235", "شحن الأموال عبر الهاتف · +235")}</Text></View>
            <View style={{ minWidth: 170 }}><Text style={{ color: colors.text, fontSize: 12, fontWeight: "900", marginBottom: 10 }}>{t("Navigation", "التنقل")}</Text>{links.slice(1).map(([label, href]) => <MotionPressable key={href} onPress={() => router.push(href as never)} style={{ paddingVertical: 4 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t(label, arabicLabels[label])}</Text></MotionPressable>)}</View>
            <View style={{ minWidth: 220 }}><Text style={{ color: colors.text, fontSize: 12, fontWeight: "900", marginBottom: 10 }}>{t("Informations", "معلومات")}</Text><MotionPressable onPress={() => router.push("/faq" as never)} style={{ paddingVertical: 4 }} accessibilityRole="link"><Text style={{ color: colors.muted, fontSize: 12 }}>{t("FAQ", "الأسئلة الشائعة")}</Text></MotionPressable><MotionPressable onPress={() => router.push("/politique-confidentialite" as never)} style={{ paddingVertical: 4 }} accessibilityRole="link"><Text style={{ color: colors.muted, fontSize: 12 }}>{t("Politique de confidentialité", "سياسة الخصوصية")}</Text></MotionPressable><MotionPressable onPress={() => router.push("/cgu" as never)} style={{ paddingVertical: 4 }} accessibilityRole="link"><Text style={{ color: colors.muted, fontSize: 12 }}>{t("Conditions d’utilisation", "شروط الاستخدام")}</Text></MotionPressable></View>
          </View>
          <Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", marginTop: 24 }}>{t("© 2026 ZenaPay · Tchad", "© 2026 ZenaPay · تشاد")}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
