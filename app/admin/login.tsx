import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { BrandMark, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function AdminLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = trpc.adminAuth.login.useMutation({ onSuccess: () => router.replace("/admin/2fa" as never) });

  return <ScreenContainer containerClassName="bg-[#F4F7FB]"><View style={{ flex: 1, justifyContent: "center", paddingHorizontal: 24, maxWidth: 520, width: "100%", alignSelf: "center" }}><View style={{ alignItems: "center", marginBottom: 30 }}><BrandMark /><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, marginTop: 12 }}>ESPACE ADMINISTRATEUR</Text></View><View style={{ backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 24, shadowColor: colors.navy, shadowOpacity: 0.07, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 3 }}><View style={{ width: 52, height: 52, borderRadius: 17, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center", marginBottom: 17 }}><Ionicons name="lock-closed" size={23} color={colors.blue} /></View><Text style={{ color: colors.text, fontSize: 23, fontWeight: "900" }}>Connexion admin</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 10 }}>Utilisez votre compte administrateur TchadPay. Une validation 2FA sera demandée après vérification du mot de passe.</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="Email professionnel" placeholderTextColor={colors.muted} style={inputStyle} /><TextInput value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="Mot de passe" placeholderTextColor={colors.muted} style={inputStyle} /><View style={{ marginTop: 4 }}>{login.error ? <Text style={{ color: colors.red, fontSize: 12, lineHeight: 18, marginBottom: 12 }}>{login.error.message}</Text> : null}<PrimaryButton icon="arrow-forward-outline" disabled={login.isPending || !email.trim() || !password} onPress={() => login.mutate({ email: email.trim(), password })}>{login.isPending ? "Vérification…" : "Continuer vers la 2FA"}</PrimaryButton></View><View style={{ backgroundColor: colors.orangeSoft, borderRadius: 14, padding: 13, marginTop: 18, flexDirection: "row", gap: 10 }}><Ionicons name="shield-checkmark-outline" size={18} color="#A76606" /><Text style={{ flex: 1, color: colors.text, fontSize: 12, lineHeight: 18 }}>Les tentatives sont limitées côté serveur et les sessions admin sont séparées des sessions utilisateur.</Text></View></View><Pressable onPress={() => router.replace("/" as never)} style={{ alignItems: "center", marginTop: 20 }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>Retour à l’application</Text></Pressable></View></ScreenContainer>;
}

const inputStyle = { borderWidth: 1, borderColor: colors.border, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 13, color: colors.text, fontSize: 14, marginTop: 14, backgroundColor: "#FBFCFE" } as const;
