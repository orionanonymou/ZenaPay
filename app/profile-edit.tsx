import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { AppHeader, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { useProfile } from "@/lib/app-preferences";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";

export default function ProfileEditScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useProfile();
  const remoteUpdate = trpc.profile.update.useMutation();
  const [name, setName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [saving, setSaving] = useState(false);
  const save = async () => { setSaving(true); try { await remoteUpdate.mutateAsync({ name: name.trim(), email: email.trim() || undefined }); await updateProfile({ fullName: name.trim(), email: email.trim() }); Alert.alert("Profil mis à jour", "Vos informations ont été enregistrées."); router.back(); } catch (error) { Alert.alert("Mise à jour impossible", error instanceof Error ? error.message : "Réessayez plus tard."); } finally { setSaving(false); } };
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ paddingBottom: 35 }}><AppHeader title="Modifier mon profil" subtitle="Vos informations personnelles" back /><View style={{ paddingHorizontal: 20, paddingTop: 8 }}><Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700", marginBottom: 8 }}>NOM COMPLET</Text><TextInput value={name} onChangeText={setName} placeholder="Votre nom complet" placeholderTextColor={colors.muted} style={{ backgroundColor: colors.surface, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, fontSize: 15, fontWeight: "700" }} /><Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700", marginTop: 20, marginBottom: 8 }}>EMAIL</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="vous@example.com" placeholderTextColor={colors.muted} style={{ backgroundColor: colors.surface, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, fontSize: 15, fontWeight: "700" }} /><Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700", marginTop: 20, marginBottom: 8 }}>NUMÉRO DE TÉLÉPHONE</Text><View style={{ backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, flexDirection: "row", justifyContent: "space-between" }}><Text style={{ color: colors.muted, fontSize: 15, fontWeight: "700" }}>{profile.phone}</Text><Text style={{ color: colors.green, fontSize: 11, fontWeight: "800" }}>VÉRIFIÉ</Text></View><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 9 }}>Le numéro est lié à votre vérification OTP et ne peut pas être modifié ici.</Text><View style={{ marginTop: 28 }}><PrimaryButton disabled={saving || !name.trim()} icon="checkmark" onPress={() => void save()}>{saving ? "Enregistrement..." : "Enregistrer les modifications"}</PrimaryButton></View></View></ScrollView></ScreenContainer>;
}
