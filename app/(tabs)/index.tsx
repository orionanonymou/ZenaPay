import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, Pressable, Text, View } from "react-native";

import { ActionTile, AppHeader, BalanceCard, colors, IconButton, SectionTitle, styles } from "@/components/tchadpay-ui";
import { DEMO_CARD, DEMO_TRANSACTIONS, DEMO_USER, formatShortCfa } from "@/lib/tchadpay-data";
import { ScreenContainer } from "@/components/screen-container";

export default function HomeScreen() {
  const router = useRouter();
  return (
    <ScreenContainer containerClassName="bg-[#F6F8FC]">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <AppHeader title={`Bonjour ${DEMO_USER.firstName}`} subtitle="Votre argent, vos règles." right={<IconButton icon="notifications-outline" badge onPress={() => router.push("/notifications")} />} />
        <View style={{ paddingHorizontal: 20 }}>
          <BalanceCard balance={DEMO_CARD.balance} card={DEMO_CARD} onPress={() => router.push("/(tabs)/cards")} />

          <View style={{ flexDirection: "row", gap: 11, marginTop: 16 }}>
            <ActionTile icon="add-circle-outline" label="Recharger" tint="blue" onPress={() => router.push({ pathname: "/(tabs)/cards", params: { action: "recharge" } })} />
            <ActionTile icon="card-outline" label="Créer une carte" tint="orange" onPress={() => router.push({ pathname: "/(tabs)/cards", params: { action: "choose" } })} />
            <ActionTile icon="book-outline" label="Tutoriels" tint="blue" onPress={() => router.push("/(tabs)/tutorials")} />
          </View>

          <View style={{ marginTop: 26 }}>
            <SectionTitle title="Ma carte active" action="Voir les détails" onAction={() => router.push("/(tabs)/cards")} />
            <Pressable onPress={() => router.push("/(tabs)/cards")} style={({ pressed }) => [{ backgroundColor: colors.white, borderRadius: 18, padding: 15, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.border }, pressed && styles.pressed]}>
              <View style={{ width: 43, height: 43, borderRadius: 14, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="card" size={21} color={colors.blue} /></View>
              <View style={{ flex: 1, marginLeft: 12 }}><Text style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}>Carte {DEMO_CARD.type}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>•••• {DEMO_CARD.last4}  ·  Expire {DEMO_CARD.expiry}</Text></View>
              <View style={{ alignItems: "flex-end" }}><Text style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}>{formatShortCfa(DEMO_CARD.balance)}</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green }} /><Text style={{ color: colors.green, fontSize: 10, fontWeight: "700" }}>Active</Text></View></View>
            </Pressable>
          </View>

          <View style={{ marginTop: 26 }}>
            <SectionTitle title="Dernières opérations" action="Tout voir" onAction={() => router.push("/(tabs)/history")} />
            <View style={{ backgroundColor: colors.white, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}>
              {DEMO_TRANSACTIONS.slice(0, 3).map((tx, index) => (
                <Pressable key={tx.id} onPress={() => router.push("/(tabs)/history")} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: index === 2 ? 0 : 1, borderBottomColor: colors.border }, pressed && styles.pressed]}>
                  <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: tx.direction === "in" ? colors.greenSoft : colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name={tx.direction === "in" ? "arrow-down" : "arrow-up"} size={18} color={tx.direction === "in" ? colors.green : "#A76606"} /></View>
                  <View style={{ flex: 1, marginLeft: 11 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "700" }}>{tx.label}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{tx.date}</Text></View>
                  <Text style={{ color: tx.direction === "in" ? colors.green : colors.text, fontSize: 13, fontWeight: "800" }}>{tx.direction === "in" ? "+" : "−"}{formatShortCfa(tx.amount)}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable onPress={() => router.push("/(tabs)/tutorials")} style={({ pressed }) => [{ marginTop: 25, minHeight: 112, overflow: "hidden", borderRadius: 21, padding: 18, backgroundColor: colors.orange }, pressed && styles.pressed]}>
            <View style={{ width: 210 }}><Text style={{ color: colors.navy, fontSize: 11, fontWeight: "900", letterSpacing: 1 }}>NOUVEAU PACK</Text><Text style={{ color: colors.navy, fontSize: 19, fontWeight: "900", marginTop: 6 }}>Snapchat+ Facile</Text><Text style={{ color: "#75500E", fontSize: 12, marginTop: 4 }}>Carte + tutoriel + support prioritaire 7 jours</Text></View>
            <View style={{ position: "absolute", right: 19, top: 31, width: 52, height: 52, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.55)", alignItems: "center", justifyContent: "center" }}><Ionicons name="sparkles" size={24} color={colors.navy} /></View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
