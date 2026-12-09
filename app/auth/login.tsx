import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { AppHeader, BrandMark, colors, PrimaryButton, SecondaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { authenticateBiometric, getStoredPin, hasPin } from "@/lib/security";

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [hasLocalPin, setHasLocalPin] = useState(false);
  useEffect(() => { void hasPin().then(setHasLocalPin); }, []);
  const valid = /^[6-9]\d{7}$/.test(phone);
  const requestOtp = trpc.otp.request.useMutation({ onSuccess: (result) => router.push({ pathname: "/auth/otp", params: { phone: result.maskedPhone, normalizedPhone: `+235${phone}` } }), onError: (error) => Alert.alert("Code indisponible", error.message) });
  const loginPin = trpc.auth.loginPin.useMutation({ onSuccess: () => router.replace("/(tabs)"), onError: (error) => Alert.alert("Connexion refusée", error.message === "PIN_LOGIN_INVALID" ? "Numéro ou PIN incorrect." : error.message) });
  const loginBiometric = async () => { const result = await authenticateBiometric(); if (!result.success) return; const stored = await getStoredPin(); if (!stored) return Alert.alert("PIN requis", "Configurez d’abord votre PIN sur cet appareil."); loginPin.mutate({ phone: `+235${phone}`, pin: stored }); };
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}><AppHeader title="Connexion" subtitle="Retrouvez votre espace ZenaPay" back /><View style={{ flex: 1, paddingTop: 28 }}><BrandMark /><Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "900", marginTop: 28 }}>Votre numéro de téléphone</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 10 }}>Nouveau client : recevez un OTP. Client existant : utilisez votre PIN ou votre biométrie.</Text><View style={{ backgroundColor: colors.surface, borderRadius: 17, borderWidth: 1, borderColor: phone ? colors.blue : colors.border, marginTop: 27, padding: 15 }}><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "700" }}>NUMÉRO TCHADIEN</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginTop: 7 }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: "800" }}>+235</Text><TextInput value={phone} onChangeText={(value) => setPhone(value.replace(/\D/g, "").slice(0, 8))} keyboardType="phone-pad" placeholder="66 00 00 00" placeholderTextColor={colors.muted} style={{ flex: 1, color: colors.text, fontSize: 18, fontWeight: "800" }} /></View></View>{hasLocalPin && <><TextInput value={pin} onChangeText={(value) => setPin(value.replace(/\D/g, "").slice(0, 4))} secureTextEntry keyboardType="number-pad" maxLength={4} placeholder="PIN à 4 chiffres" placeholderTextColor={colors.muted} style={{ backgroundColor: colors.surface, borderRadius: 17, padding: 16, marginTop: 12, color: colors.text, fontSize: 18, letterSpacing: 8 }} /><View style={{ marginTop: 10 }}><PrimaryButton disabled={!valid || pin.length !== 4 || loginPin.isPending} icon="key" onPress={() => loginPin.mutate({ phone: `+235${phone}`, pin })}>Se connecter avec le PIN</PrimaryButton></View><View style={{ marginTop: 10 }}><SecondaryButton icon="finger-print" onPress={() => void loginBiometric()}>Utiliser la biométrie</SecondaryButton></View></>}</View><View style={{ gap: 10 }}><PrimaryButton disabled={!valid || requestOtp.isPending} icon="chatbubble-ellipses-outline" onPress={() => requestOtp.mutate({ phone: `+235${phone}` })}>{requestOtp.isPending ? "Envoi sécurisé…" : "Nouveau client : recevoir un OTP"}</PrimaryButton></View></ScrollView></ScreenContainer>;
}
