import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { AppHeader, colors, IconButton, Pill, SectionTitle, styles } from "@/components/tchadpay-ui";
import { formatShortCfa } from "@/lib/tchadpay-data";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";

type Filter = "Tout" | "Entrées" | "Sorties";
type Activity = { id: number; operator: string; amountXaf: number; status: "pending" | "success" | "failed"; createdAt: Date | string };

export default function HistoryScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("Tout");
  const [recentOnly, setRecentOnly] = useState(false);
  const transactions = trpc.cards.transactions.useQuery(undefined, { retry: false, staleTime: 10_000 });
  const filtered = useMemo(() => {
    const activities = (transactions.data ?? []) as Activity[];
    const matching = filter === "Sorties" ? [] : activities;
    return recentOnly ? matching.slice(0, 3) : matching;
  }, [transactions.data, filter, recentOnly]);
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 35 }}><AppHeader title="Activité" subtitle="Toutes vos opérations" right={<IconButton icon="options-outline" onPress={() => setRecentOnly((value) => !value)} />} /><View style={{ paddingHorizontal: 20 }}><View style={{ flexDirection: "row", gap: 8, marginBottom: 22 }}>{(["Tout", "Entrées", "Sorties"] as Filter[]).map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={{ paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, backgroundColor: filter === item ? colors.blue : colors.white, borderWidth: 1, borderColor: filter === item ? colors.blue : colors.border }}><Text style={{ color: filter === item ? colors.white : colors.muted, fontSize: 12, fontWeight: "800" }}>{item}</Text></Pressable>)}</View><View style={{ backgroundColor: colors.surface, borderRadius: 19, padding: 16, borderWidth: 1, borderColor: colors.border }}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}><Text style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}>{filtered.length} opération{filtered.length > 1 ? "s" : ""}</Text><Pressable onPress={() => setRecentOnly((value) => !value)}><Text style={{ color: colors.blue, fontSize: 11, fontWeight: "800" }}>{recentOnly ? "Toutes les dates" : "3 dernières opérations"}</Text></Pressable></View>{transactions.isLoading ? <Text style={{ color: colors.muted, fontSize: 12, paddingVertical: 18 }}>Chargement de votre activité…</Text> : filtered.length === 0 ? <Text style={{ color: colors.muted, fontSize: 12, paddingVertical: 18 }}>Aucune recharge persistée pour le moment.</Text> : filtered.map((tx, index) => <TransactionRow key={tx.id} tx={tx} last={index === filtered.length - 1} />)}</View><View style={{ marginTop: 26 }}><SectionTitle title="Besoin d’aide ?" /><Pressable onPress={() => router.push("/support")} style={({ pressed }) => [{ backgroundColor: colors.blueSoft, borderRadius: 18, padding: 16, flexDirection: "row", alignItems: "center", gap: 11 }, pressed && styles.pressed]}><View style={{ width: 37, height: 37, borderRadius: 13, backgroundColor: colors.blue, alignItems: "center", justifyContent: "center" }}><Ionicons name="chatbubbles" size={18} color={colors.white} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}>Une opération vous semble incorrecte ?</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>Notre équipe est disponible sur WhatsApp.</Text></View><Ionicons name="chevron-forward" size={18} color={colors.blue} /></Pressable></View></View></ScrollView></ScreenContainer>;
}

function TransactionRow({ tx, last }: { tx: Activity; last: boolean }) { const router = useRouter(); const pending = tx.status === "pending"; return <Pressable onPress={() => router.push({ pathname: "/transaction", params: { id: String(tx.id) } })} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: 11, paddingVertical: 15, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border }, pressed && styles.pressed]}><View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: pending ? colors.orangeSoft : colors.greenSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name={pending ? "time-outline" : "arrow-down"} size={18} color={pending ? "#A76606" : colors.green} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}>Recharge {tx.operator}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{formatDate(tx.createdAt)}</Text></View><View style={{ alignItems: "flex-end" }}><Text style={{ color: colors.green, fontSize: 13, fontWeight: "900" }}>+{formatShortCfa(tx.amountXaf)}</Text><View style={{ marginTop: 5 }}><Pill tone={pending ? "orange" : "green"}>{pending ? "En attente" : tx.status === "failed" ? "Échec" : "Réussi"}</Pill></View></View></Pressable>; }
function formatDate(value: Date | string) { return new Date(value).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); }
