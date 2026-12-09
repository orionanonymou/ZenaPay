import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { AppHeader, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function OtpScreen() {
  const router = useRouter();
  const { phone, normalizedPhone } = useLocalSearchParams<{ phone?: string; normalizedPhone?: string }>();
  const [code, setCode] = useState("");
  const verify = trpc.otp.verify.useMutation({ onSuccess: () => router.replace("/auth/profile"), onError: (error) => { setCode(""); Alert.alert("Code invalide", error.message); } });
  const request = trpc.otp.request.useMutation({ onSuccess: () => Alert.alert("Code renvoyé", "Un nouveau code a été envoyé."), onError: (error) => Alert.alert("Renvoi impossible", error.message) });
  const valid = code.length === 6;
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}><AppHeader title="Vérification" subtitle="Un code protège votre compte" back /><View style={{ flex: 1, alignItems: "center", paddingTop: 42 }}><View style={{ width: 68, height: 68, borderRadius: 24, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="chatbox-ellipses" size={30} color={colors.blue} /></View><Text style={{ color: colors.text, fontSize: 25, fontWeight: "900", marginTop: 21 }}>Entrez le code reçu</Text><Text style={{ color: colors.muted, fontSize: 13, textAlign: "center", marginTop: 9 }}>Un code à 6 chiffres a été envoyé au{"\n"}{phone || "+235 votre numéro"}.</Text><TextInput autoFocus value={code} onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="•  •  •  •  •  •" placeholderTextColor={colors.border} style={{ color: colors.text, fontSize: 29, fontWeight: "900", letterSpacing: 8, textAlign: "center", width: 260, marginTop: 27, paddingBottom: 11, borderBottomWidth: 2, borderBottomColor: valid ? colors.green : colors.blue }} /><Pressable style={{ marginTop: 23 }} disabled={request.isPending} onPress={() => normalizedPhone && request.mutate({ phone: normalizedPhone })}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>{request.isPending ? "Envoi…" : "Renvoyer le code"}</Text></Pressable></View><PrimaryButton disabled={!valid || verify.isPending} icon="checkmark" onPress={() => normalizedPhone && verify.mutate({ phone: normalizedPhone, code })}>{verify.isPending ? "Vérification…" : "Vérifier le code"}</PrimaryButton></ScrollView></ScreenContainer>;
}
