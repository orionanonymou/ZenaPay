import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { AppHeader, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";

export default function OtpScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const [code, setCode] = useState("");
  const valid = code.length === 4;
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}><AppHeader title="Vérification" subtitle="Un code protège votre compte" back /><View style={{ flex: 1, alignItems: "center", paddingTop: 42 }}><View style={{ width: 68, height: 68, borderRadius: 24, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="chatbox-ellipses" size={30} color={colors.blue} /></View><Text style={{ color: colors.text, fontSize: 25, fontWeight: "900", marginTop: 21 }}>Entrez le code reçu</Text><Text style={{ color: colors.muted, fontSize: 13, textAlign: "center", marginTop: 9 }}>Un code à 4 chiffres a été envoyé au{"\n"}{phone || "+235 votre numéro"}.</Text><TextInput autoFocus value={code} onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 4))} keyboardType="number-pad" maxLength={4} placeholder="•  •  •  •" placeholderTextColor={colors.border} style={{ color: colors.text, fontSize: 33, fontWeight: "900", letterSpacing: 13, textAlign: "center", width: 220, marginTop: 27, paddingBottom: 11, borderBottomWidth: 2, borderBottomColor: valid ? colors.green : colors.blue }} /><Pressable style={{ marginTop: 23 }} onPress={() => setCode("")}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>Renvoyer le code</Text></Pressable></View><PrimaryButton disabled={!valid} icon="checkmark" onPress={() => router.push("/auth/profile")}>Vérifier le code</PrimaryButton></ScrollView></ScreenContainer>;
}
