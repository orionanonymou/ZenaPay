import { Ionicons } from "@expo/vector-icons";
import { useRouter, usePathname } from "expo-router";
import { PropsWithChildren, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { colors, MotionPressable } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";

const links = [
  ["Accueil", "/"],
  ["Offres", "/offres"],
  ["Services", "/services"],
  ["À propos", "/a-propos"],
  ["FAQ", "/faq"],
] as const;
const arabic: Record<string, string> = {
  Accueil: "الرئيسية",
  Offres: "العروض",
  Services: "الخدمات",
  "À propos": "من نحن",
  FAQ: "الأسئلة الشائعة",
};

function Wordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Image
        source={require("@/assets/zenapay/logo-mark.jpeg")}
        style={{ width: 38, height: 38, borderRadius: 12 }}
      />
      <Text
        style={{
          color: inverse ? colors.white : colors.navy,
          fontSize: 20,
          fontWeight: "600",
          letterSpacing: -0.6,
        }}
      >
        ZenaPay
      </Text>
    </View>
  );
}

export function PublicShell({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const { width } = useWindowDimensions();
  const [menuOpen, setMenuOpen] = useState(false);
  const mobile = width < 900;
  const rtl = language === "ar";
  const toggle = () => void setLanguage(language === "fr" ? "ar" : "fr");
  const navigate = (href: string) => {
    setMenuOpen(false);
    router.push(href as never);
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        direction: rtl ? "rtl" : "ltr",
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 36 }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 1520,
            alignSelf: "center",
            paddingHorizontal: mobile ? 12 : 24,
            paddingTop: mobile ? 10 : 18,
          }}
        >
          <View
            style={{
              backgroundColor: colors.navy,
              borderRadius: 24,
              paddingHorizontal: mobile ? 16 : 22,
              paddingVertical: mobile ? 13 : 12,
              shadowColor: "#071128",
              shadowOpacity: 0.22,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 12 },
              elevation: 8,
            }}
          >
            <View
              style={{
                minHeight: 48,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              <MotionPressable
                onPress={() => navigate("/")}
                accessibilityRole="link"
                accessibilityLabel={t(
                  "Accueil ZenaPay",
                  "الصفحة الرئيسية لـ ZenaPay",
                )}
              >
                <Wordmark inverse />
              </MotionPressable>
              {!mobile ? (
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: width > 1200 ? 28 : 14,
                  }}
                >
                  {links.map(([label, href]) => {
                    const active = pathname === href;
                    return (
                      <MotionPressable
                        key={href}
                        onPress={() => navigate(href)}
                        accessibilityRole="link"
                        accessibilityLabel={t(label, arabic[label])}
                        style={{
                          paddingHorizontal: 5,
                          paddingVertical: 9,
                          borderBottomWidth: 2,
                          borderBottomColor: active
                            ? colors.orange
                            : "transparent",
                        }}
                      >
                        <Text
                          style={{
                            color: active ? colors.white : "#AEBBD7",
                            fontSize: 13,
                            fontWeight: "500",
                          }}
                        >
                          {t(label, arabic[label])}
                        </Text>
                      </MotionPressable>
                    );
                  })}
                </View>
              ) : (
                <View style={{ flex: 1 }} />
              )}
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <MotionPressable
                  onPress={toggle}
                  accessibilityRole="button"
                  accessibilityLabel={t("Changer la langue", "تغيير اللغة")}
                  style={{
                    minWidth: 42,
                    height: 38,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.18)",
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 9,
                  }}
                >
                  <Text style={{ fontSize: language === "fr" ? 18 : 17 }}>
                    {language === "fr" ? "🇫🇷" : "ع"}
                  </Text>
                </MotionPressable>
                {mobile ? (
                  <MotionPressable
                    onPress={() => setMenuOpen((value) => !value)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      menuOpen
                        ? t("Fermer le menu", "إغلاق القائمة")
                        : t("Ouvrir le menu", "فتح القائمة")
                    }
                    accessibilityState={{ expanded: menuOpen }}
                    style={{
                      width: 42,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: "rgba(255,255,255,0.08)",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons
                      name={menuOpen ? "close" : "menu"}
                      size={22}
                      color={colors.white}
                    />
                  </MotionPressable>
                ) : null}
              </View>
            </View>
            {mobile && menuOpen ? (
              <View
                style={{
                  borderTopWidth: 1,
                  borderTopColor: "rgba(255,255,255,0.12)",
                  marginTop: 12,
                  paddingTop: 9,
                  gap: 2,
                }}
              >
                {links.map(([label, href]) => {
                  const active = pathname === href;
                  return (
                    <MotionPressable
                      key={href}
                      onPress={() => navigate(href)}
                      accessibilityRole="link"
                      accessibilityLabel={t(label, arabic[label])}
                      style={{
                        paddingVertical: 12,
                        paddingHorizontal: 7,
                        borderRadius: 10,
                        backgroundColor: active
                          ? "rgba(244,163,64,0.14)"
                          : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          color: active ? colors.orange : colors.white,
                          fontSize: 14,
                          fontWeight: "500",
                        }}
                      >
                        {t(label, arabic[label])}
                      </Text>
                    </MotionPressable>
                  );
                })}
              </View>
            ) : null}
          </View>
        </View>
        {children}
        <View
          style={{
            width: "100%",
            maxWidth: 1520,
            alignSelf: "center",
            paddingHorizontal: mobile ? 20 : 38,
            paddingTop: 78,
          }}
        >
          <View
            style={{
              backgroundColor: colors.navy,
              borderRadius: 30,
              padding: mobile ? 22 : 34,
            }}
          >
            <View
              style={{
                flexDirection: mobile ? "column" : "row",
                gap: 34,
                justifyContent: "space-between",
              }}
            >
              <View style={{ maxWidth: 330 }}>
                <Wordmark inverse />
                <Text
                  style={{
                    color: "#AEBBD7",
                    fontSize: 13,
                    lineHeight: 21,
                    marginTop: 15,
                  }}
                >
                  {t(
                    "Plateforme technique et distributeur de cartes virtuelles. Paiements en ligne, sécurité et clarté.",
                    "منصة تقنية وموزع للبطاقات الافتراضية. مدفوعات عبر الإنترنت وأمان ووضوح.",
                  )}
                </Text>
              </View>
              <View>
                <Text
                  style={{
                    color: colors.orange,
                    fontSize: 12,
                    fontWeight: "500",
                    marginBottom: 10,
                  }}
                >
                  {t("Explorer", "استكشف")}
                </Text>
                {links.slice(1, 4).map(([label, href]) => (
                  <MotionPressable
                    key={href}
                    onPress={() => navigate(href)}
                    style={{ paddingVertical: 4 }}
                  >
                    <Text style={{ color: "#D5DDF1", fontSize: 13 }}>
                      {t(label, arabic[label])}
                    </Text>
                  </MotionPressable>
                ))}
              </View>
              <View>
                <Text
                  style={{
                    color: colors.orange,
                    fontSize: 12,
                    fontWeight: "500",
                    marginBottom: 10,
                  }}
                >
                  {t("Assistance", "المساعدة")}
                </Text>
                {[
                  ["FAQ", "/faq", "الأسئلة الشائعة"],
                  ["Contact", "/contact", "اتصل بنا"],
                  [
                    "Politique de confidentialité",
                    "/politique-confidentialite",
                    "سياسة الخصوصية",
                  ],
                ].map(([label, href, labelAr]) => (
                  <MotionPressable
                    key={href}
                    onPress={() => navigate(href)}
                    style={{ paddingVertical: 4 }}
                  >
                    <Text style={{ color: "#D5DDF1", fontSize: 13 }}>
                      {t(label, labelAr)}
                    </Text>
                  </MotionPressable>
                ))}
              </View>
            </View>
            <View
              style={{
                height: 1,
                backgroundColor: "rgba(255,255,255,0.12)",
                marginTop: 28,
                marginBottom: 18,
              }}
            />
            <Text
              style={{ color: "#8493B2", fontSize: 11, textAlign: "center" }}
            >
              {t(
                "© 2026 ZenaPay · Plateforme technique · Tchad",
                "© 2026 ZenaPay · منصة تقنية · تشاد",
              )}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
