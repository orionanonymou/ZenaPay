import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { AppHeader, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function ProfileSetupScreen() {
  const router = useRouter();
  const acceptTerms = trpc.profile.acceptTerms.useMutation();
  const updateProfile = trpc.profile.update.useMutation();
  const [name, setName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const enter = async () => { await updateProfile.mutateAsync({ name: name.trim() }); await acceptTerms.mutateAsync(); router.replace("/(tabs)"); };
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}><AppHeader title="Votre profil" subtitle="Une dernière étape pour commencer" back /><View style={{ flex: 1, paddingTop: 32 }}><View style={{ width: 64, height: 64, borderRadius: 22, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="person-add-outline" size={30} color="#A76606" /></View><Text style={{ color: colors.text, fontSize: 27, lineHeight: 33, fontWeight: "900", marginTop: 20 }}>Comment devons-nous vous appeler ?</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 9 }}>Votre prénom nous aide à personnaliser votre expérience.</Text><TextInput value={name} onChangeText={setName} placeholder="Votre nom complet" placeholderTextColor={colors.muted} style={{ backgroundColor: colors.surface, borderRadius: 17, borderWidth: 1, borderColor: name ? colors.blue : colors.border, padding: 17, color: colors.text, fontSize: 16, fontWeight: "700", marginTop: 25 }} /><Pressable onPress={() => setAccepted((value) => !value)} style={{ flexDirection: "row", gap: 11, alignItems: "flex-start", marginTop: 22 }}><View style={{ width: 23, height: 23, borderRadius: 8, borderWidth: 1.5, borderColor: accepted ? colors.blue : colors.border, backgroundColor: accepted ? colors.blue : colors.white, alignItems: "center", justifyContent: "center" }}>{accepted && <Ionicons name="checkmark" size={16} color={colors.white} />}</View><Text style={{ flex: 1, color: colors.muted, fontSize: 12, lineHeight: 18 }}>J’accepte les conditions générales d’utilisation et la politique de confidentialité de ZenaPay.</Text></Pressable></View><PrimaryButton disabled={!name.trim() || !accepted || acceptTerms.isPending || updateProfile.isPending} icon="arrow-forward" onPress={() => void enter()}>Entrer dans ZenaPay</PrimaryButton></ScrollView></ScreenContainer>;
}
