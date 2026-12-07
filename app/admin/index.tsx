import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { colors } from "@/components/tchadpay-ui";

const metrics = [
  { label: "Dossiers KYC en attente", value: "—", icon: "shield-checkmark-outline" as const, tone: colors.orangeSoft, color: "#A76606" },
  { label: "Utilisateurs actifs", value: "—", icon: "people-outline" as const, tone: colors.blueSoft, color: colors.blue },
  { label: "Cartes actives", value: "—", icon: "card-outline" as const, tone: colors.greenSoft, color: colors.green },
  { label: "Transactions aujourd’hui", value: "—", icon: "swap-horizontal-outline" as const, tone: colors.blueSoft, color: colors.blue },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  return <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 22, paddingBottom: 42 }}><View style={{ backgroundColor: colors.navy, borderRadius: 20, padding: 22, overflow: "hidden" }}><Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1 }}>CENTRE DE CONTRÔLE</Text><Text style={{ color: colors.white, fontSize: 24, fontWeight: "900", marginTop: 8 }}>Bienvenue dans TchadPay Admin</Text><Text style={{ color: "#C4CEE2", fontSize: 13, lineHeight: 20, marginTop: 8, maxWidth: 650 }}>Supervisez les opérations de la plateforme et traitez les demandes prioritaires depuis un espace unique.</Text><View style={{ position: "absolute", right: 28, bottom: -25, width: 120, height: 120, borderRadius: 60, borderWidth: 20, borderColor: "rgba(255,255,255,0.07)" }} /></View><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 18 }}>{metrics.map((metric) => <View key={metric.label} style={{ flexGrow: 1, flexBasis: 190, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16 }}><View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: metric.tone, alignItems: "center", justifyContent: "center" }}><Ionicons name={metric.icon} size={18} color={metric.color} /></View><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "800", marginTop: 16 }}>{metric.label}</Text><Text style={{ color: colors.text, fontSize: 25, fontWeight: "900", marginTop: 5 }}>{metric.value}</Text></View>)}</View><View style={{ backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 18, marginTop: 18 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: "900" }}>Priorité opérationnelle</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 7 }}>Le module KYC est le premier flux opérationnel activé dans ce back-office.</Text><Pressable onPress={() => router.push("/admin/kyc" as never)} style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "900" }}>Ouvrir la file KYC</Text><Ionicons name="arrow-forward" size={16} color={colors.blue} /></Pressable></View></ScrollView>;
}
