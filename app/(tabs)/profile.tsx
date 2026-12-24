import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Alert, ScrollView, Text, View } from "react-native";

import { MotionPressable, AppHeader, colors, GlowAccent, InfoRow, Pill, PrimaryButton, SectionTitle, StaggeredEntrance, styles } from "@/components/tchadpay-ui";
import { copy, isKycVerified, kycTierLabel, ltrStyle, localizeBackendError, useLanguage, useProfile, useT } from "@/lib/app-preferences";
import { ScreenContainer } from "@/components/screen-container";
import { useKyc } from "@/lib/kyc-state";
import { trpc } from "@/lib/trpc";
import { clearUserInfo, removeSessionToken } from "@/lib/_core/auth";
import { hasNotificationPermission, requestNotificationPermission } from "@/lib/notifications";

export default function ProfileScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const { profile } = useProfile();
  const { submission } = useKyc();
  const { language, label: languageLabel } = useLanguage();
  const labels = copy[language];
  const t = useT();
  useEffect(() => { void hasNotificationPermission().then(setNotifications).catch(() => setNotifications(false)); }, []);
  const logout = trpc.auth.logout.useMutation({
    onSuccess: async () => {
      await removeSessionToken();
      await clearUserInfo();
      router.replace("/auth/login");
    },
    onError: (error) => Alert.alert(t("Déconnexion impossible", "تعذر تسجيل الخروج"), localizeBackendError(error, language, t("Impossible de se déconnecter pour le moment.", "تعذر تسجيل الخروج حالياً."))),
  });
  const handleLogout = () => { if (!logout.isPending) logout.mutate(); };
  const verified = isKycVerified(submission?.kycTier);

  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}><AppHeader title={labels.profileTitle} subtitle={labels.profileSubtitle} /><View style={{ paddingHorizontal: 20 }}>
    <StaggeredEntrance distance={8}>
      <View style={{ backgroundColor: colors.navy, borderRadius: 22, padding: 19, flexDirection: "row", alignItems: "center", overflow: "hidden", position: "relative" }}>
        <View style={{ zIndex: 2, flexDirection: "row", alignItems: "center", flex: 1 }}><View style={{ width: 55, height: 55, borderRadius: 20, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.navy, fontSize: 22, fontWeight: "900" }}>{profile.fullName.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</Text></View><View style={{ marginLeft: 14, flex: 1, minWidth: 0 }}><Text style={{ color: colors.white, fontSize: 18, fontWeight: "900", flexShrink: 1 }} numberOfLines={1}>{profile.fullName}</Text><Text style={[{ color: "#BFC9E4", fontSize: 12, marginTop: 4 }, ltrStyle]} numberOfLines={1}>{profile.phone}</Text><Pill tone={verified ? "green" : "red"}>{verified ? "✓ " : "! "}{kycTierLabel(submission?.kycTier, language)}</Pill></View></View>
        <MotionPressable onPress={() => router.push("/profile-edit")} style={{ zIndex: 2, width: 34, height: 34, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}><Ionicons name="pencil" size={16} color={colors.white} /></MotionPressable>
        <View pointerEvents="none" style={{ position: "absolute", width: 150, height: 150, borderRadius: 100, borderWidth: 1, borderColor: "rgba(244,163,64,0.22)", right: -42, top: -66 }} /><View pointerEvents="none" style={{ position: "absolute", width: 106, height: 106, borderRadius: 100, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", right: 12, top: -21 }} /><GlowAccent color={colors.orange} />
      </View>
    </StaggeredEntrance>

    <StaggeredEntrance delay={65} distance={8}><View style={{ marginTop: 25 }}><SectionTitle title={labels.security} /><View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}><InfoRow icon="key-outline" label={t("Code PIN", "رمز PIN")} value={t("Gérer le code", "إدارة الرمز")} onPress={() => router.push("/security")} /><InfoRow icon="finger-print-outline" label={t("Biométrie", "البيانات الحيوية")} value={t("Configurer", "إعداد")} onPress={() => router.push("/security")} /><InfoRow icon="phone-portrait-outline" label={t("Numéro de téléphone", "رقم الهاتف")} value={profile.phone} onPress={() => Alert.alert(t("Numéro vérifié", "تم التحقق من الرقم"), t("Votre numéro est vérifié par OTP.", "تم التحقق من رقمك عبر رمز OTP."))} /></View></View></StaggeredEntrance>

    <StaggeredEntrance delay={120} distance={8}><View style={{ marginTop: 25 }}><SectionTitle title={labels.preferences} /><View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}><MotionPressable onPress={async () => { if (notifications) { setNotifications(false); return; } const granted = await requestNotificationPermission().catch(() => false); if (!granted) { Alert.alert(t("Notifications désactivées", "الإشعارات معطلة"), t("Autorisez les notifications dans les réglages de votre appareil pour recevoir les confirmations.", "اسمح بالإشعارات من إعدادات جهازك لتلقي التأكيدات.")); return; } setNotifications(true); }} style={({ pressed }) => [{ minHeight: 70, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: colors.border }, pressed && styles.pressed]}><View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="notifications-outline" size={18} color="#A76606" /></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 14, fontWeight: "700" }}>{labels.notifications}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>{t("Recevoir les confirmations et alertes", "تلقي التأكيدات والتنبيهات")}</Text></View><AnimatedToggle value={notifications} /></MotionPressable><InfoRow icon="language-outline" label={labels.language} value={languageLabel} onPress={() => router.push("/language")} /><InfoRow icon="shield-checkmark-outline" label={t("Vérification KYC", "التحقق من الهوية")} value={t("Identité et accès aux cartes", "الهوية والوصول إلى البطاقات")} onPress={() => router.push("/kyc")} /><InfoRow icon="document-text-outline" label={t("Conditions d’utilisation", "شروط الاستخدام")} onPress={() => Alert.alert(t("Conditions d’utilisation", "شروط الاستخدام"), t("Les conditions générales seront affichées ici dans la version production.", "سيتم عرض الشروط العامة هنا في نسخة الإنتاج."))} last /></View></View></StaggeredEntrance>

    <StaggeredEntrance delay={175} distance={8}><View style={{ marginTop: 25 }}><SectionTitle title={t("Packs et découverte", "الباقات والاكتشاف")} /><View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}><InfoRow icon="pricetag-outline" label={t("Packs & offres", "الباقات والعروض")} value={t("Cartes, tutoriels et support prioritaire", "البطاقات والدروس والدعم ذي الأولوية")} onPress={() => router.push("/packs")} /><InfoRow icon="rocket-outline" label={t("Revoir la présentation", "إعادة العرض التقديمي")} value={t("Les 3 étapes de ZenaPay", "مراحل ZenaPay الثلاث")} onPress={() => router.push("/onboarding")} last /></View></View></StaggeredEntrance>

    <StaggeredEntrance delay={230} distance={8}><View style={{ marginTop: 25 }}><SectionTitle title={t("Besoin d’aide ?", "هل تحتاج إلى مساعدة؟")} /><View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}><InfoRow icon="help-circle-outline" label={t("Centre d’aide et FAQ", "مركز المساعدة والأسئلة الشائعة")} value={t("Réponses aux questions fréquentes", "إجابات عن الأسئلة المتكررة")} onPress={() => router.push("/support")} /><InfoRow icon="logo-whatsapp" label={t("Contacter le support", "التواصل مع الدعم")} value={t("Réponse rapide sur WhatsApp", "رد سريع عبر واتساب")} onPress={() => Alert.alert(t("Support WhatsApp", "دعم واتساب"), t("Le bouton WhatsApp sera connecté au numéro officiel ZenaPay en production.", "سيتم ربط زر واتساب بالرقم الرسمي لـ ZenaPay في نسخة الإنتاج."))} last /></View></View></StaggeredEntrance>

    <StaggeredEntrance delay={285} distance={8}><View style={{ marginTop: 22 }}><PrimaryButton icon="log-out-outline" disabled={logout.isPending} onPress={handleLogout}>{logout.isPending ? t("Déconnexion…", "جارٍ تسجيل الخروج…") : t("Se déconnecter", "تسجيل الخروج")}</PrimaryButton></View><Text style={{ color: colors.muted, textAlign: "center", fontSize: 11, marginTop: 16 }}>{t("ZenaPay v1.0.0", "ZenaPay الإصدار 1.0.0")}</Text></StaggeredEntrance>
  </View></ScrollView></ScreenContainer>;
}

function AnimatedToggle({ value }: { value: boolean }) {
  const progress = useSharedValue(value ? 1 : 0);
  useEffect(() => { progress.value = withSpring(value ? 1 : 0, { damping: 16, stiffness: 260, mass: 0.6 }); }, [value, progress]);
  const knobStyle = useAnimatedStyle(() => ({ transform: [{ translateX: progress.value * 18 }] }));
  return <Animated.View pointerEvents="none" style={{ width: 43, height: 25, borderRadius: 100, padding: 3, backgroundColor: value ? colors.blue : "#D7DCE7", justifyContent: "center" }}><Animated.View style={[{ width: 19, height: 19, borderRadius: 10, backgroundColor: colors.surface }, knobStyle]} /></Animated.View>;
}
