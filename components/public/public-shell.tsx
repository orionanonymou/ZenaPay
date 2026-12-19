import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { PropsWithChildren } from "react";
import { ScrollView, Text, View } from "react-native";

import { BrandMark, colors, MotionPressable } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";

const links = [
  ["Accueil", "/"],
  ["Offres", "/offres"],
  ["Services", "/services"],
  ["À propos", "/a-propos"],
  ["Contact", "/contact"],
] as const;

const arabicLabels: Record<string, string> = {
  Accueil: "الرئيسية",
  Offres: "العروض",
  Services: "الخدمات",
  "À propos": "من نحن",
  Contact: "اتصل بنا",
};

export function PublicShell({ children }: PropsWithChildren) {
  const router = useRouter();
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const rtl = language === "ar";

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, direction: rtl ? "rtl" : "ltr" }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
        <View style={{ borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: "rgba(255,255,255,0.96)" }}>
          <View style={{ width: "100%", maxWidth: 1180, alignSelf: "center", paddingHorizontal: 24, paddingVertical: 16, flexDirection: "row", alignItems: "center", gap: 18 }}>
            <MotionPressable onPress={() => router.push("/" as never)} accessibilityRole="link" accessibilityLabel={t("Accueil ZenaPay", "الصفحة الرئيسية لـ ZenaPay")}>
              <BrandMark />
            </MotionPressable>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 18, alignItems: "center", flexGrow: 1 }}>
              {links.map(([label, href]) => <MotionPressable key={href} onPress={() => router.push(href as never)} style={{ paddingVertical: 8, paddingHorizontal: 4 }} accessibilityRole="link" accessibilityLabel={t(label, arabicLabels[label])}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}>{t(label, arabicLabels[label])}</Text></MotionPressable>)}
            </ScrollView>
            <MotionPressable onPress={() => void setLanguage(language === "fr" ? "ar" : "fr")} style={{ minWidth: 56, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, borderWidth: 1, borderColor: colors.border, alignItems: "center" }} accessibilityRole="button" accessibilityLabel={t("Changer la langue vers l’arabe", "تغيير اللغة إلى الفرنسية")}><Text style={{ color: colors.blue, fontSize: 12, fontWeight: "900" }}>{language === "fr" ? "العربية" : "FR"}</Text></MotionPressable>
            <MotionPressable onPress={() => router.push("/auth/login" as never)} style={{ backgroundColor: colors.navy, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 11, flexDirection: "row", alignItems: "center", gap: 7 }} accessibilityRole="link" accessibilityLabel={t("Se connecter", "تسجيل الدخول")}><Text style={{ color: colors.white, fontSize: 12, fontWeight: "900" }}>{t("Se connecter", "تسجيل الدخول")}</Text><Ionicons name={rtl ? "arrow-back" : "arrow-forward"} size={14} color={colors.orange} /></MotionPressable>
          </View>
        </View>
        {children}
        <View style={{ width: "100%", maxWidth: 1180, alignSelf: "center", paddingHorizontal: 24, paddingTop: 36 }}>
          <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 22, flexDirection: "row", flexWrap: "wrap", gap: 24, justifyContent: "space-between" }}>
            <View style={{ maxWidth: 310 }}><BrandMark /><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 12 }}>{t("Simple. Sécurisé. Sans frontières.", "بسيط. آمن. بلا حدود.")}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 9 }}>{t("Recharges Mobile Money · +235", "شحن الأموال عبر الهاتف · +235")}</Text></View>
            <View style={{ minWidth: 170 }}><Text style={{ color: colors.text, fontSize: 12, fontWeight: "900", marginBottom: 10 }}>{t("Navigation", "التنقل")}</Text>{links.slice(1).map(([label, href]) => <MotionPressable key={href} onPress={() => router.push(href as never)} style={{ paddingVertical: 4 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t(label, arabicLabels[label])}</Text></MotionPressable>)}</View>
            <View style={{ minWidth: 220 }}><Text style={{ color: colors.text, fontSize: 12, fontWeight: "900", marginBottom: 10 }}>{t("Informations", "معلومات")}</Text><MotionPressable onPress={() => router.push("/faq" as never)} style={{ paddingVertical: 4 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t("FAQ", "الأسئلة الشائعة")}</Text></MotionPressable><MotionPressable onPress={() => router.push("/politique-confidentialite" as never)} style={{ paddingVertical: 4 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t("Politique de confidentialité", "سياسة الخصوصية")}</Text></MotionPressable><MotionPressable onPress={() => router.push("/cgu" as never)} style={{ paddingVertical: 4 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t("Conditions d’utilisation", "شروط الاستخدام")}</Text></MotionPressable></View>
          </View>
          <Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", marginTop: 24 }}>{t("© 2026 ZenaPay · Tchad", "© 2026 ZenaPay · تشاد")}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
