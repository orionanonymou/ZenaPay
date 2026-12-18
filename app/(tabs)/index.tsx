import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Platform, ScrollView, Text, View } from "react-native";

import { ActionTile, AppHeader, BalanceCard, colors, IconButton, MotionPressable, SectionTitle, StaggeredEntrance, styles } from "@/components/tchadpay-ui";
import { DEMO_CARD, DEMO_TRANSACTIONS, DEMO_USER, formatShortCfa } from "@/lib/tchadpay-data";
import { ScreenContainer } from "@/components/screen-container";
import { ltrStyle, useLanguage, useT } from "@/lib/app-preferences";
import { PublicHome } from "@/components/public/public-home";

export default function HomeScreen() {
  if (Platform.OS === "web") return <PublicHome />;
  return <MobileHomeScreen />;
}

export function MobileHomeScreen() {
  const router = useRouter();
  const t = useT();
  const { language } = useLanguage();
  const transactionLabel = (label: string) => ({
    "Recharge Airtel Money": t("Recharge Airtel Money", "شحن Airtel Money"),
    "Spotify Premium": "Spotify Premium",
    "Création carte Standard": t("Création carte Standard", "إنشاء بطاقة Standard"),
  })[label] ?? label;
  const transactionDate = (date: string) => ({
    "Aujourd’hui, 10:42": t("Aujourd’hui, 10:42", "اليوم، 10:42"),
    "Hier, 18:20": t("Hier, 18:20", "أمس، 18:20"),
    "12 juin 2026": t("12 juin 2026", "12 يونيو 2026"),
  })[date] ?? date;

  return (
    <ScreenContainer containerClassName="bg-[#F6F8FC]">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <AppHeader title={`${t("Bonjour", "مرحباً")} ${DEMO_USER.firstName}`} subtitle={t("Votre argent, vos règles.", "أموالك، قواعدك.")} right={<IconButton icon="notifications-outline" badge onPress={() => router.push("/notifications")} />} />
        <View style={{ paddingHorizontal: 20 }}>
          <StaggeredEntrance delay={40}>
            <BalanceCard balance={DEMO_CARD.balance} card={DEMO_CARD} onPress={() => router.push("/(tabs)/cards")} />
          </StaggeredEntrance>

          <StaggeredEntrance delay={110}>
            <View style={{ flexDirection: "row", gap: 11, marginTop: 16 }}>
              <ActionTile icon="add-circle-outline" label={t("Recharger", "شحن")} tint="blue" onPress={() => router.push({ pathname: "/(tabs)/cards", params: { action: "recharge" } })} />
              <ActionTile icon="card-outline" label={t("Créer une carte", "إنشاء بطاقة")} tint="orange" onPress={() => router.push({ pathname: "/(tabs)/cards", params: { action: "choose" } })} />
              <ActionTile icon="book-outline" label={t("Tutoriels", "الدروس")} tint="blue" onPress={() => router.push("/(tabs)/tutorials")} />
            </View>
          </StaggeredEntrance>

          <StaggeredEntrance delay={180}>
            <View style={{ marginTop: 26 }}>
              <SectionTitle title={t("Ma carte active", "بطاقتي النشطة")} action={t("Voir les détails", "عرض التفاصيل")} onAction={() => router.push("/(tabs)/cards")} />
              <MotionPressable onPress={() => router.push("/(tabs)/cards")} style={({ pressed }) => [{ backgroundColor: colors.surface, borderRadius: 18, padding: 15, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.border }, pressed && styles.pressed]}>
                <View style={{ width: 43, height: 43, borderRadius: 14, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="card" size={21} color={colors.blue} /></View>
                <View style={{ flex: 1, minWidth: 0, marginLeft: 12 }}><Text style={{ color: colors.text, fontSize: 14, fontWeight: "800" }} numberOfLines={1}>{t("Carte", "بطاقة")} <Text style={ltrStyle}>{DEMO_CARD.type}</Text></Text><Text style={[{ color: colors.muted, fontSize: 12, marginTop: 3 }, ltrStyle]} numberOfLines={1}>•••• {DEMO_CARD.last4}  ·  {t("Expire", "تنتهي")} {DEMO_CARD.expiry}</Text></View>
                <View style={{ alignItems: "flex-end", minWidth: 76 }}><Text style={[{ color: colors.text, fontSize: 14, fontWeight: "800" }, ltrStyle]}>{formatShortCfa(DEMO_CARD.balance, language)}</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green }} /><Text style={{ color: colors.green, fontSize: 10, fontWeight: "700" }}>{t("Active", "نشطة")}</Text></View></View>
              </MotionPressable>
            </View>
          </StaggeredEntrance>

          <StaggeredEntrance delay={250}>
            <View style={{ marginTop: 26 }}>
              <SectionTitle title={t("Dernières opérations", "آخر العمليات")} action={t("Tout voir", "عرض الكل")} onAction={() => router.push("/(tabs)/history")} />
              <View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}>
                {DEMO_TRANSACTIONS.slice(0, 3).map((tx, index) => (
                  <MotionPressable key={tx.id} onPress={() => router.push("/(tabs)/history")} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: index === 2 ? 0 : 1, borderBottomColor: colors.border }, pressed && styles.pressed]}>
                    <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: tx.direction === "in" ? colors.greenSoft : colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name={tx.direction === "in" ? "arrow-down" : "arrow-up"} size={18} color={tx.direction === "in" ? colors.green : "#A76606"} /></View>
                    <View style={{ flex: 1, marginLeft: 11 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "700", flexShrink: 1 }} numberOfLines={1}>{transactionLabel(tx.label)}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{transactionDate(tx.date)}</Text></View>
                    <Text style={[{ color: tx.direction === "in" ? colors.green : colors.text, fontSize: 13, fontWeight: "800" }, ltrStyle]}>{tx.direction === "in" ? "+" : "−"}{formatShortCfa(tx.amount, language)}</Text>
                  </MotionPressable>
                ))}
              </View>
            </View>
          </StaggeredEntrance>

          <StaggeredEntrance delay={320}>
            <MotionPressable onPress={() => router.push("/packs")} style={({ pressed }) => [{ marginTop: 25, minHeight: 112, overflow: "hidden", borderRadius: 21, padding: 18, backgroundColor: colors.orange }, pressed && styles.pressed]}>
              <View style={{ width: "72%", minWidth: 0 }}><Text style={{ color: colors.navy, fontSize: 11, fontWeight: "900", letterSpacing: 1 }}>{t("NOUVEAU PACK", "باقة جديدة")}</Text><Text style={[{ color: colors.navy, fontSize: 19, fontWeight: "900", marginTop: 6 }, ltrStyle]} numberOfLines={1}>Snapchat+ Facile</Text><Text style={{ color: "#75500E", fontSize: 12, marginTop: 4 }} numberOfLines={2}>{t("Carte + tutoriel + support prioritaire 7 jours", "بطاقة + درس + دعم ذو أولوية لمدة 7 أيام")}</Text></View>
              <View style={{ position: "absolute", right: 19, top: 31, width: 52, height: 52, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.55)", alignItems: "center", justifyContent: "center" }}><Ionicons name="sparkles" size={24} color={colors.navy} /></View>
            </MotionPressable>
          </StaggeredEntrance>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
