import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";

import { AppHeader, colors, PrimaryButton, SecondaryButton, styles } from "@/components/tchadpay-ui";
import { KycDocumentType, useKyc } from "@/lib/kyc-state";
import { ScreenContainer } from "@/components/screen-container";

const documents: { key: KycDocumentType; label: string; detail: string }[] = [
  { key: "cni", label: "Carte Nationale d’Identité", detail: "Document recommandé" },
  { key: "passport", label: "Passeport", detail: "Document accepté" },
  { key: "driving_license", label: "Permis de conduire", detail: "Accepté en dernier recours" },
];
const statusCopy = { pending: ["Dossier en cours de vérification", "Notre équipe vérifie vos documents manuellement."], approved: ["Identité validée", "Vous pouvez maintenant créer et recharger vos cartes."], rejected: ["Dossier à compléter", "Consultez le motif puis envoyez de nouveaux documents."] } as const;
type PhotoKind = "id" | "selfie" | "advancedId" | "selfieHolding";

export default function KycScreen() {
  const router = useRouter();
  const { submission, submit, submitAdvanced } = useKyc();
  const [documentType, setDocumentType] = useState<KycDocumentType>(submission?.documentType ?? "cni");
  const [idDocumentUri, setIdDocumentUri] = useState(submission?.idDocumentUri ?? "");
  const [selfieUri, setSelfieUri] = useState(submission?.selfieUri ?? "");
  const [advancedIdUri, setAdvancedIdUri] = useState("");
  const [selfieHoldingUri, setSelfieHoldingUri] = useState("");
  const [saving, setSaving] = useState(false);
  const setPhoto = (kind: PhotoKind, uri: string) => { if (kind === "id") setIdDocumentUri(uri); else if (kind === "selfie") setSelfieUri(uri); else if (kind === "advancedId") setAdvancedIdUri(uri); else setSelfieHoldingUri(uri); };
  const chooseImage = async (kind: PhotoKind) => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) { Alert.alert("Permission requise", "Autorisez l’appareil photo pour prendre vos justificatifs."); return; }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.7, allowsEditing: true });
    if (!result.canceled && result.assets[0]?.uri) setPhoto(kind, result.assets[0].uri);
  };
  const chooseFromLibrary = async (kind: PhotoKind) => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7, allowsEditing: true });
    if (!result.canceled && result.assets[0]?.uri) setPhoto(kind, result.assets[0].uri);
  };
  const save = async () => {
    if (!idDocumentUri || !selfieUri) { Alert.alert("Documents manquants", "Ajoutez une photo de votre pièce d’identité et un selfie."); return; }
    setSaving(true);
    try { await submit({ documentType, idDocumentUri, selfieUri }); Alert.alert("Dossier envoyé", "Votre dossier est en cours de vérification manuelle."); }
    catch (error) { Alert.alert("Envoi impossible", error instanceof Error ? error.message : "Réessayez dans quelques instants."); }
    finally { setSaving(false); }
  };
  const saveAdvanced = async () => {
    if (!advancedIdUri || !selfieHoldingUri) { Alert.alert("Documents manquants", "Ajoutez la pièce d’identité et une photo de vous tenant cette pièce en main."); return; }
    setSaving(true);
    try { await submitAdvanced({ idDocumentUri: advancedIdUri, selfieHoldingUri }); Alert.alert("Dossier avancé envoyé", "Votre demande est en cours de vérification manuelle."); }
    catch (error) { Alert.alert("Envoi impossible", error instanceof Error ? error.message : "Réessayez dans quelques instants."); }
    finally { setSaving(false); }
  };
  if (submission && submission.status !== "rejected" && submission.kycTier !== "standard") return <StatusView status={submission.status} onBack={() => router.back()} />;
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ paddingBottom: 35 }}><AppHeader title="Compléter mon KYC" subtitle="Vérification d’identité obligatoire" back /><View style={{ paddingHorizontal: 20 }}><View style={{ backgroundColor: colors.blueSoft, borderRadius: 18, padding: 16, flexDirection: "row", gap: 11 }}><Ionicons name="shield-checkmark" size={23} color={colors.blue} /><Text style={{ flex: 1, color: colors.text, fontSize: 13, lineHeight: 19 }}>ZenaPay distribue des cartes émises par un prestataire tiers. Nous ne conservons pas vos fonds. La validation manuelle protège votre compte.</Text></View>{submission?.status === "rejected" && <View style={{ backgroundColor: colors.redSoft, borderRadius: 16, padding: 15, marginTop: 15 }}><Text style={{ color: colors.red, fontWeight: "900" }}>Motif du rejet</Text><Text style={{ color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 5 }}>{submission.rejectionReason || "Documents illisibles ou incomplets."}</Text></View>}<Text style={{ color: colors.text, fontSize: 16, fontWeight: "900", marginTop: 24, marginBottom: 11 }}>1. Choisir le document</Text><View style={{ backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 15, borderWidth: 1, borderColor: colors.border }}>{documents.map((item, index) => <Pressable key={item.key} onPress={() => setDocumentType(item.key)} style={({ pressed }) => [{ paddingVertical: 15, flexDirection: "row", alignItems: "center", gap: 11, borderBottomWidth: index === documents.length - 1 ? 0 : 1, borderBottomColor: colors.border }, pressed && styles.pressed]}><View style={{ width: 37, height: 37, borderRadius: 12, backgroundColor: documentType === item.key ? colors.blue : colors.bg, alignItems: "center", justifyContent: "center" }}><Ionicons name={item.key === "passport" ? "book-outline" : "card-outline"} size={18} color={documentType === item.key ? colors.white : colors.blue} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}>{item.label}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{item.detail}</Text></View>{documentType === item.key && <Ionicons name="checkmark-circle" size={21} color={colors.blue} />}</Pressable>)}</View><UploadBox title="2. Photo de la pièce d’identité (recto)" uri={idDocumentUri} onCamera={() => void chooseImage("id")} onLibrary={() => void chooseFromLibrary("id")} /><UploadBox title="3. Selfie de votre visage" uri={selfieUri} onCamera={() => void chooseImage("selfie")} onLibrary={() => void chooseFromLibrary("selfie")} /><PrimaryButton disabled={saving} icon="send-outline" onPress={save}>{saving ? "Envoi en cours..." : "Envoyer mon dossier"}</PrimaryButton>{submission?.kycTier === "standard" && <View style={{ marginTop: 28, backgroundColor: colors.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: "900" }}>Passer au niveau Avancé</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6 }}>Ajoutez une photo de votre pièce et un selfie où vous tenez la pièce en main. Ces documents restent privés et seront vérifiés manuellement.</Text><UploadBox title="Pièce tenue en main" uri={advancedIdUri} onCamera={() => void chooseImage("advancedId")} onLibrary={() => void chooseFromLibrary("advancedId")} /><UploadBox title="Selfie avec la pièce en main" uri={selfieHoldingUri} onCamera={() => void chooseImage("selfieHolding")} onLibrary={() => void chooseFromLibrary("selfieHolding")} /><PrimaryButton disabled={saving} icon="shield-checkmark-outline" onPress={saveAdvanced}>{saving ? "Envoi en cours..." : "Envoyer la demande Avancée"}</PrimaryButton></View>}<Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", lineHeight: 17, marginTop: 12 }}>Vos documents sont stockés dans un espace privé et accessibles uniquement aux administrateurs autorisés.</Text></View></ScrollView></ScreenContainer>;
}
function UploadBox({ title, uri, onCamera, onLibrary }: { title: string; uri: string; onCamera: () => void; onLibrary: () => void }) { return <View style={{ marginTop: 23 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: "900", marginBottom: 10 }}>{title}</Text><View style={{ backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: uri ? colors.green : colors.border, overflow: "hidden" }}>{uri ? <Image source={{ uri }} style={{ height: 145, width: "100%" }} resizeMode="cover" /> : <View style={{ height: 125, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}><Ionicons name="image-outline" size={32} color={colors.muted} /><Text style={{ color: colors.muted, fontSize: 12, marginTop: 7 }}>Aucun fichier sélectionné</Text></View>}<View style={{ flexDirection: "row", gap: 9, padding: 12 }}><SecondaryButton icon="camera-outline" onPress={onCamera}>Appareil photo</SecondaryButton><SecondaryButton icon="images-outline" onPress={onLibrary}>Galerie</SecondaryButton></View></View></View>; }
function StatusView({ status, onBack }: { status: "pending" | "approved"; onBack: () => void }) { const copy = statusCopy[status]; return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}><AppHeader title="Statut KYC" subtitle="Vérification d’identité" back onBack={onBack} /><View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><View style={{ width: 78, height: 78, borderRadius: 28, backgroundColor: status === "approved" ? colors.greenSoft : colors.orangeSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name={status === "approved" ? "checkmark-circle" : "time-outline"} size={42} color={status === "approved" ? colors.green : colors.orange} /></View><Text style={{ color: colors.text, fontSize: 24, fontWeight: "900", textAlign: "center", marginTop: 20 }}>{copy[0]}</Text><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 9 }}>{copy[1]}</Text></View><SecondaryButton onPress={onBack}>Retour</SecondaryButton></ScrollView></ScreenContainer>; }
