import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { colors, PrimaryButton, SecondaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";

const content = {
  maintenance: { icon: "construct-outline" as const, tone: colors.orange, title: "TchadPay revient bientôt", body: "Une courte maintenance est en cours pour améliorer la sécurité de vos paiements.", action: "Réessayer" },
  offline: { icon: "cloud-offline-outline" as const, tone: colors.blue, title: "Pas de connexion internet", body: "Vérifiez votre connexion puis réessayez. Vos informations restent protégées.", action: "Réessayer" },
  payment: { icon: "alert-circle-outline" as const, tone: colors.red, title: "Paiement non confirmé", body: "Nous n’avons pas reçu la confirmation de l’opérateur. Ne relancez pas le paiement tout de suite.", action: "Voir l’aide" },
  expired: { icon: "calendar-outline" as const, tone: colors.orange, title: "Votre carte arrive à expiration", body: "Renouvelez votre carte avant la date affichée pour continuer vos abonnements sans interruption.", action: "Renouveler" },
  update: { icon: "download-outline" as const, tone: colors.blue, title: "Mise à jour disponible", body: "Une nouvelle version de TchadPay améliore la stabilité et la sécurité de l’application.", action: "Mettre à jour" },
};

export default function TechnicalScreen() {
  const router = useRouter();
  const { mode = "offline" } = useLocalSearchParams<{ mode?: keyof typeof content }>();
  const item = content[mode as keyof typeof content] || content.offline;
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}><View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><View style={{ width: 86, height: 86, borderRadius: 31, backgroundColor: item.tone === colors.red ? colors.redSoft : item.tone === colors.orange ? colors.orangeSoft : colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name={item.icon} size={40} color={item.tone} /></View><Text style={{ color: colors.text, fontSize: 27, lineHeight: 33, textAlign: "center", fontWeight: "900", marginTop: 23 }}>{item.title}</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 22, textAlign: "center", marginTop: 11, maxWidth: 330 }}>{item.body}</Text></View><View style={{ gap: 10 }}><PrimaryButton icon="refresh" onPress={() => router.replace("/(tabs)")}>{item.action}</PrimaryButton><SecondaryButton onPress={() => router.replace("/(tabs)")}>Retour à l’accueil</SecondaryButton></View></ScrollView></ScreenContainer>;
}
