import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { PropsWithChildren } from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";

import { BrandMark, colors, GlowAccent, MotionPressable, StaggeredEntrance } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";

const navigation = [
  { label: "Vue d’ensemble", icon: "grid-outline" as const, href: "/admin", enabled: true },
  { label: "KYC", icon: "shield-checkmark-outline" as const, href: "/admin/kyc", enabled: true },
  { label: "Utilisateurs", icon: "people-outline" as const, href: "/admin/users", enabled: true },
  { label: "Cartes virtuelles", icon: "card-outline" as const, href: "/admin/cards", enabled: true },
  { label: "Catalogue cartes", icon: "pricetags-outline" as const, href: "/admin/card-plans", enabled: true },
  { label: "Transactions", icon: "swap-horizontal-outline" as const, href: "/admin/transactions", enabled: false },
  { label: "Packs & offres", icon: "pricetags-outline" as const, href: "/admin/packs", enabled: false },
  { label: "Support", icon: "chatbubbles-outline" as const, href: "/admin/support", enabled: false },
  { label: "Paramètres", icon: "settings-outline" as const, href: "/admin/settings", enabled: false },
  { label: "Journal d’activité", icon: "document-text-outline" as const, href: "/admin/audit", enabled: false },
];

export function AdminShell({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useT();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const current = navigation.find((item) => item.href === pathname) ?? navigation[0];
  const go = (href: string) => router.replace(href as never);

  return <View style={{ flex: 1, flexDirection: wide ? "row" : "column", backgroundColor: "#F4F7FB" }}>
    {wide ? <View style={{ width: 256, backgroundColor: colors.navy, paddingHorizontal: 16, paddingTop: 28, paddingBottom: 20 }}>
      <View style={{ paddingHorizontal: 10, marginBottom: 30 }}><BrandMark /><Text style={{ color: "#AAB8D6", fontSize: 11, fontWeight: "800", letterSpacing: 1.2, marginTop: 9 }}>{t("BACK-OFFICE", "الإدارة")}</Text></View>
      <ScrollView showsVerticalScrollIndicator={false}><NavItems pathname={pathname} onNavigate={go} /></ScrollView>
      <View style={{ borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.12)", paddingTop: 15, marginTop: 15 }}><View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 10 }}><View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}><Ionicons name="shield-checkmark" size={17} color={colors.navy} /></View><View><Text style={{ color: colors.white, fontSize: 12, fontWeight: "900" }}>{t("Accès administrateur", "دخول المسؤول")}</Text><Text style={{ color: "#AAB8D6", fontSize: 10, marginTop: 3 }}>{t("Session protégée", "جلسة محمية")}</Text></View></View></View>
    </View> : <View style={{ backgroundColor: colors.navy, paddingTop: 16, paddingHorizontal: 16, paddingBottom: 12 }}><View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><BrandMark compact /><Text style={{ color: colors.white, fontSize: 14, fontWeight: "900" }}>{t("Back-office", "الإدارة")}</Text><Ionicons name="shield-checkmark" size={20} color={colors.orange} /></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 13 }}><NavItems pathname={pathname} onNavigate={go} compact /></ScrollView></View>}
    <View style={{ flex: 1, minWidth: 0 }}><View style={{ minHeight: 76, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border, paddingHorizontal: wide ? 32 : 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between", overflow: "hidden", position: "relative" }}><View style={{ zIndex: 2, minWidth: 0, flex: 1 }}><Text style={{ color: colors.text, fontSize: 20, fontWeight: "900" }} numberOfLines={1}>{t(current.label, navArabic[current.label] ?? current.label)}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }} numberOfLines={1}>{t("Pilotage sécurisé de la plateforme ZenaPay", "إدارة آمنة لمنصة ZenaPay")}</Text></View><View style={{ zIndex: 2, flexDirection: "row", alignItems: "center", gap: 8, marginLeft: 14, backgroundColor: colors.greenSoft, borderRadius: 100, paddingHorizontal: 10, paddingVertical: 7 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green }} /><Text style={{ color: colors.green, fontSize: 10, fontWeight: "900" }}>{t("Session active", "جلسة نشطة")}</Text><View style={{ width: 30, height: 30, borderRadius: 11, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}><Ionicons name="person" size={15} color={colors.blue} /></View></View><GlowAccent color={colors.blue} /></View><StaggeredEntrance style={{ flex: 1 }}>{children}</StaggeredEntrance></View>
  </View>;
}

const navArabic: Record<string, string> = { "Vue d’ensemble": "نظرة عامة", KYC: "التحقق", Utilisateurs: "المستخدمون", "Cartes virtuelles": "البطاقات الافتراضية", "Catalogue cartes": "كتالوج البطاقات", Transactions: "المعاملات", "Packs & offres": "الباقات والعروض", Support: "الدعم", Paramètres: "الإعدادات", "Journal d’activité": "سجل النشاط" };

function NavItems({ pathname, onNavigate, compact = false }: { pathname: string; onNavigate: (href: string) => void; compact?: boolean }) {
  const t = useT();
  const { language } = useLanguage();
  return <>{navigation.map((item) => { const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)); return <MotionPressable key={item.href} disabled={!item.enabled} onPress={() => onNavigate(item.href)} style={({ pressed }) => [{ position: "relative", flexDirection: "row", alignItems: "center", gap: 11, borderRadius: 12, paddingHorizontal: compact ? 12 : 11, paddingVertical: compact ? 9 : 12, marginBottom: compact ? 0 : 5, backgroundColor: active ? "rgba(255,255,255,0.14)" : "transparent", opacity: item.enabled ? 1 : 0.43 }, pressed && { opacity: 0.72 }]}>{active && <View pointerEvents="none" style={{ position: "absolute", [language === "ar" ? "right" : "left"]: 0, top: compact ? 8 : 10, width: 3, height: compact ? 20 : 24, borderRadius: 2, backgroundColor: colors.orange }} />}<Ionicons name={item.icon} size={18} color={active ? colors.orange : "#D5DDF1"} /><Text style={{ color: active ? colors.white : "#D5DDF1", fontSize: 12, fontWeight: active ? "900" : "700", flexShrink: 1 }}>{t(item.label, navArabic[item.label] ?? item.label)}</Text>{!item.enabled && <Ionicons name="lock-closed-outline" size={12} color="#AAB8D6" />}{item.label === "KYC" && <View style={{ marginLeft: "auto", minWidth: 19, height: 19, paddingHorizontal: 5, borderRadius: 10, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.navy, fontSize: 10, fontWeight: "900" }}>!</Text></View>}</MotionPressable>; })}</>;
}

export function AdminLoading() {
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F4F7FB" }}><Ionicons name="shield-checkmark-outline" size={34} color={colors.blue} /><Text style={{ color: colors.muted, fontSize: 13, marginTop: 12 }}>{useT()("Vérification de la session administrateur…", "جارٍ التحقق من جلسة المسؤول…")}</Text></View>;
}
