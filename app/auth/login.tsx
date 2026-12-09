import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { AppHeader, BrandMark, colors, PrimaryButton, SecondaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const valid = /^[6-9]\d{7}$/.test(phone);
  const requestOtp = trpc.otp.request.useMutation({ onSuccess: (result) => router.push({ pathname: "/auth/otp", params: { phone: result.maskedPhone, normalizedPhone: `+235${phone}` } }), onError: (error) => Alert.alert("Code indisponible", error.message) });
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}><AppHeader title="Connexion" subtitle="Retrouvez votre espace TchadPay" back /><View style={{ flex: 1, paddingTop: 28 }}><BrandMark /><Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "900", marginTop: 28 }}>Votre numéro de téléphone</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 10 }}>Nous vous enverrons un code à usage unique pour sécuriser votre connexion.</Text><View style={{ backgroundColor: colors.surface, borderRadius: 17, borderWidth: 1, borderColor: phone ? colors.blue : colors.border, marginTop: 27, padding: 15 }}><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "700" }}>NUMÉRO TCHADIEN</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginTop: 7 }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: "800" }}>+235</Text><TextInput value={phone} onChangeText={(value) => setPhone(value.replace(/\D/g, "").slice(0, 8))} keyboardType="phone-pad" placeholder="66 00 00 00" placeholderTextColor={colors.muted} style={{ flex: 1, color: colors.text, fontSize: 18, fontWeight: "800" }} /></View></View><View style={{ flexDirection: "row", gap: 9, marginTop: 14, alignItems: "flex-start" }}><Ionicons name="shield-checkmark-outline" size={18} color={colors.green} /><Text style={{ flex: 1, color: colors.muted, fontSize: 12, lineHeight: 18 }}>Votre numéro sert uniquement à la vérification OTP et à la sécurité de votre compte.</Text></View></View><View style={{ gap: 10 }}><PrimaryButton disabled={!valid || requestOtp.isPending} icon="arrow-forward" onPress={() => requestOtp.mutate({ phone: `+235${phone}` })}>{requestOtp.isPending ? "Envoi sécurisé…" : "Recevoir mon code"}</PrimaryButton><SecondaryButton onPress={() => router.replace("/(tabs)")}>Continuer en mode démo</SecondaryButton></View></ScrollView></ScreenContainer>;
}
