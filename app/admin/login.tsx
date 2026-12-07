import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { BrandMark, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";

export default function AdminLoginScreen() {
  const router = useRouter();

  return (
    <ScreenContainer containerClassName="bg-[#F4F7FB]">
      <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: 24, maxWidth: 520, width: "100%", alignSelf: "center" }}>
        <View style={{ alignItems: "center", marginBottom: 30 }}><BrandMark /><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, marginTop: 12 }}>ESPACE ADMINISTRATEUR</Text></View>
        <View style={{ backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 24, shadowColor: colors.navy, shadowOpacity: 0.07, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 3 }}>
          <View style={{ width: 52, height: 52, borderRadius: 17, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center", marginBottom: 17 }}><Ionicons name="lock-closed" size={23} color={colors.blue} /></View>
          <Text style={{ color: colors.text, fontSize: 23, fontWeight: "900" }}>Accès réservé</Text>
          <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 10 }}>Cette zone est réservée aux comptes administrateurs TchadPay. Une session authentifiée et une validation 2FA seront nécessaires pour continuer.</Text>
          <View style={{ backgroundColor: colors.orangeSoft, borderRadius: 14, padding: 13, marginTop: 18, flexDirection: "row", gap: 10 }}><Ionicons name="shield-checkmark-outline" size={18} color="#A76606" /><Text style={{ flex: 1, color: colors.text, fontSize: 12, lineHeight: 18 }}>La vérification des permissions est effectuée côté serveur sur chaque procédure sensible.</Text></View>
          <View style={{ marginTop: 22 }}><PrimaryButton icon="arrow-back-outline" onPress={() => router.replace("/" as never)}>Retour à l’application</PrimaryButton></View>
        </View>
        <Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", marginTop: 18 }}>TchadPay · Back-office sécurisé</Text>
      </View>
    </ScreenContainer>
  );
}
