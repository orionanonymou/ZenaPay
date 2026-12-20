import { useRouter } from "expo-router";
import { PropsWithChildren } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";

import { BrandMark, colors, MotionPressable } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";

const links = [["Accueil", "/"], ["Offres", "/offres"], ["Services", "/services"], ["À propos", "/a-propos"], ["FAQ", "/faq"], ["Contact", "/contact"]] as const;
const arabic: Record<string, string> = { Accueil: "الرئيسية", Offres: "العروض", Services: "الخدمات", "À propos": "من نحن", FAQ: "الأسئلة الشائعة", Contact: "اتصل بنا" };

export function PublicShell({ children }: PropsWithChildren) {
  const router = useRouter(); const t = useT(); const { language, setLanguage } = useLanguage(); const { width } = useWindowDimensions();
  const mobile = width < 900; const rtl = language === "ar";
  const toggle = () => void setLanguage(language === "fr" ? "ar" : "fr");
  return <View style={{ flex: 1, backgroundColor: colors.bg, direction: rtl ? "rtl" : "ltr" }}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 36 }}>
      <View style={{ width: "100%", maxWidth: 1480, alignSelf: "center", paddingHorizontal: mobile ? 12 : 20, paddingTop: 14 }}>
        <View style={{ backgroundColor: "rgba(255,255,255,0.94)", borderWidth: 1, borderColor: colors.border, borderRadius: 22, padding: mobile ? 13 : 10, shadowColor: colors.navy, shadowOpacity: 0.06, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } }}>
          <View style={{ flexDirection: mobile ? "column" : "row", alignItems: "center", gap: mobile ? 9 : 18 }}>
            <View style={{ width: mobile ? "100%" : "auto", flexDirection: "row", alignItems: "center", justifyContent: mobile ? "space-between" : "flex-start", paddingHorizontal: mobile ? 3 : 10 }}><MotionPressable onPress={() => router.push("/" as never)} accessibilityRole="link" accessibilityLabel={t("Accueil ZenaPay", "الصفحة الرئيسية لـ ZenaPay")}><BrandMark /></MotionPressable>{mobile ? <MotionPressable onPress={toggle} accessibilityRole="button" accessibilityLabel={t("Changer la langue", "تغيير اللغة")} style={{ width: 44, height: 38, borderRadius: 13, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: language === "fr" ? 19 : 16, fontWeight: "900" }}>{language === "fr" ? "🇫🇷" : "ع"}</Text></MotionPressable> : null}</View>
            <View style={{ flex: 1, width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: mobile ? 3 : 8 }}>{links.map(([label, href]) => <MotionPressable key={href} onPress={() => router.push(href as never)} accessibilityRole="link" accessibilityLabel={t(label, arabic[label])} style={{ paddingHorizontal: mobile ? 7 : 11, paddingVertical: 9 }}><Text style={{ color: colors.text, fontSize: 12, fontWeight: "900" }}>{t(label, arabic[label])}</Text></MotionPressable>)}</View>
            {!mobile ? <MotionPressable onPress={toggle} accessibilityRole="button" accessibilityLabel={t("Changer la langue", "تغيير اللغة")} style={{ width: 44, height: 38, borderRadius: 13, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: language === "fr" ? 19 : 16, fontWeight: "900" }}>{language === "fr" ? "🇫🇷" : "ع"}</Text></MotionPressable> : null}
          </View>
        </View>
      </View>
      {children}
      <View style={{ width: "100%", maxWidth: 1480, alignSelf: "center", paddingHorizontal: mobile ? 20 : 32, paddingTop: 70 }}>
        <View style={{ height: 1, backgroundColor: colors.border, marginBottom: 26 }} />
        <View style={{ flexDirection: mobile ? "column" : "row", gap: 32, justifyContent: "space-between" }}>
          <View style={{ maxWidth: 300 }}><BrandMark /><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 13 }}>{t("Plateforme technique et distributeur de cartes virtuelles. Paiements en ligne, sécurité et clarté.", "منصة تقنية وموزع للبطاقات الافتراضية. مدفوعات عبر الإنترنت وأمان ووضوح.")}</Text></View>
          <View><Text style={{ color: colors.text, fontSize: 12, fontWeight: "900", marginBottom: 10 }}>{t("Explorer", "استكشف")}</Text>{links.slice(1, 4).map(([label, href]) => <MotionPressable key={href} onPress={() => router.push(href as never)} style={{ paddingVertical: 4 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t(label, arabic[label])}</Text></MotionPressable>)}</View>
          <View><Text style={{ color: colors.text, fontSize: 12, fontWeight: "900", marginBottom: 10 }}>{t("Confiance", "الثقة")}</Text>{[["FAQ", "/faq", "الأسئلة الشائعة"], ["Politique de confidentialité", "/politique-confidentialite", "سياسة الخصوصية"], ["Conditions d’utilisation", "/cgu", "شروط الاستخدام"]].map(([label, href, labelAr]) => <MotionPressable key={href} onPress={() => router.push(href as never)} style={{ paddingVertical: 4 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t(label, labelAr)}</Text></MotionPressable>)}</View>
        </View>
        <Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", marginTop: 30 }}>{t("© 2026 ZenaPay · Paiements en ligne · Tchad", "© 2026 ZenaPay · مدفوعات عبر الإنترنت · تشاد")}</Text>
      </View>
    </ScrollView>
  </View>;
}
