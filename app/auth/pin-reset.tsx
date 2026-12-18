import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { MotionPressable, AuthBrand, StaggeredEntrance, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { localizeBackendError, useLanguage, useT } from "@/lib/app-preferences";
import { setRefreshToken, setSessionToken } from "@/lib/_core/auth";

import { appHomeRoute } from "@/lib/route-paths";
function PinBoxes({ value, onChange, inputRef, label }: { value: string; onChange: (value: string) => void; inputRef: React.RefObject<any>; label: string }) {
  return <View style={{ marginTop: 16 }}><Text style={{ color: colors.muted, fontSize: 12, fontWeight: "800", textAlign: "center" }}>{label}</Text><MotionPressable onPress={() => inputRef.current?.focus()} style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 10, direction: "ltr" }}><TextInput ref={inputRef} value={value} onChangeText={(next) => onChange(next.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" maxLength={6} secureTextEntry accessibilityLabel={label} style={{ position: "absolute", opacity: 0, width: 280, height: 62, zIndex: 2 }} />{[0, 1, 2, 3, 4, 5].map((index) => <View key={index} style={{ width: 39, height: 54, borderRadius: 12, borderWidth: 1.5, borderColor: index < value.length ? colors.orange : colors.border, backgroundColor: index < value.length ? colors.orangeSoft : colors.surface, alignItems: "center", justifyContent: "center" }}><Text style={{ color: index < value.length ? colors.orange : colors.border, fontSize: 22, fontWeight: "900" }}>{index < value.length ? "•" : ""}</Text></View>)}</MotionPressable></View>;
}

export default function PinResetScreen() {
  const router = useRouter();
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const params = useLocalSearchParams<{ phone?: string }>();
  const [phone, setPhone] = useState((params.phone ?? "").replace(/\D/g, "").replace(/^235/, "").slice(0, 8));
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [stage, setStage] = useState<"request" | "confirm">("request");
  const [code, setCode] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [remaining, setRemaining] = useState(0);
  const newPinRef = useRef<any>(null);
  const confirmPinRef = useRef<any>(null);
  const validPhone = /^[6-9]\d{7}$/.test(phone);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [remaining]);

  const request = trpc.auth.requestPinReset.useMutation({
    onSuccess: (result) => {
      if (!result.challengeId) { Alert.alert(t("Demande reçue", "تم استلام الطلب"), t("Si ce numéro possède un compte actif, un code sera envoyé.", "إذا كان الرقم مرتبطاً بحساب نشط، فسيتم إرسال رمز.")); return; }
      setChallengeId(result.challengeId); setStage("confirm"); setRemaining(60); setCode("");
    },
    onError: (error) => Alert.alert(t("Envoi impossible", "تعذر الإرسال"), error.message === "PIN_RESET_COOLDOWN" ? t("Veuillez patienter avant de demander un nouveau code.", "يرجى الانتظار قبل طلب رمز جديد.") : localizeBackendError(error, language, t("Réessayez plus tard.", "حاول مرة أخرى لاحقاً."))),
  });
  const confirm = trpc.auth.confirmPinReset.useMutation({
    onSuccess: async (result) => { await setSessionToken(result.accessToken); await setRefreshToken(result.refreshToken); router.replace(appHomeRoute as never); },
    onError: (error) => { setCode(""); Alert.alert(t("Réinitialisation refusée", "تم رفض إعادة التعيين"), error.message === "PIN_RESET_EXPIRED" ? t("Le code a expiré. Demandez-en un nouveau.", "انتهت صلاحية الرمز. اطلب رمزاً جديداً.") : error.message === "PIN_RESET_LOCKED" ? t("Trop de tentatives. Demandez un nouveau code.", "محاولات كثيرة. اطلب رمزاً جديداً.") : error.message === "PIN_CONFIRMATION_MISMATCH" ? t("Les deux codes PIN ne correspondent pas.", "رمزا PIN غير متطابقين.") : t("Vérifiez le code reçu et réessayez.", "تحقق من الرمز المستلم وحاول مجدداً.")); },
  });

  const sendCode = () => { if (validPhone) request.mutate({ phone: `+235${phone}`, locale: language }); };
  const resend = () => { if (remaining === 0) sendCode(); };
  const submit = () => { if (challengeId && code.length === 6 && newPin.length === 6 && confirmPin.length === 6) confirm.mutate({ challengeId, code, newPin, confirmPin }); };
  const changeLanguage = () => void setLanguage(language === "fr" ? "ar" : "fr");

  return <ScreenContainer containerClassName="bg-white"><ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 24 }} keyboardShouldPersistTaps="handled"><View style={{ flex: 1, maxWidth: 440, width: "100%", alignSelf: "center", direction: language === "ar" ? "rtl" : "ltr" }}>
    <View style={{ alignItems: "flex-end" }}><MotionPressable onPress={changeLanguage} style={{ minWidth: 92, minHeight: 38, paddingHorizontal: 13, borderRadius: 19, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface }}><Text style={{ color: colors.blue, fontSize: 12, fontWeight: "800" }}>{language === "fr" ? "العربية" : "Français"}</Text></MotionPressable></View>
    <StaggeredEntrance distance={10} style={{ alignItems: "center", paddingTop: 28 }}><AuthBrand /><Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "900", textAlign: "center", marginTop: 28 }}>{t("Code PIN oublié ?", "هل نسيت رمز PIN؟")}</Text><Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 9 }}>{stage === "request" ? t("Récupération sécurisée par WhatsApp", "استرداد آمن عبر واتساب") : t("Définissez un nouveau code PIN", "أنشئ رمز PIN جديداً")}</Text></StaggeredEntrance>
    <StaggeredEntrance distance={12} style={{ marginTop: 34 }}>
      <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, textAlign: language === "ar" ? "right" : "left" }}>{t("NUMÉRO DE TÉLÉPHONE", "رقم الهاتف")}</Text>
      <View style={{ backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", marginTop: 9, borderWidth: 1, borderColor: validPhone ? colors.blue : colors.border }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: "900", direction: "ltr" }}>+235</Text><View style={{ width: 1, height: 26, backgroundColor: colors.border, marginHorizontal: 12 }} /><TextInput value={phone} onChangeText={(value) => setPhone(value.replace(/\D/g, "").slice(0, 8))} editable={stage === "request"} keyboardType="phone-pad" placeholder={t("66 00 00 00", "66 00 00 00")} placeholderTextColor={colors.muted} style={{ flex: 1, color: colors.text, fontSize: 18, paddingVertical: 16, direction: "ltr", textAlign: "left" }} /></View>
      {stage === "request" ? <><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 27 }}>{t("Un code de réinitialisation vous sera envoyé par WhatsApp.", "سيتم إرسال رمز إعادة التعيين عبر واتساب.")}</Text><View style={{ marginTop: 24 }}><PrimaryButton disabled={!validPhone || request.isPending} icon="logo-whatsapp" onPress={sendCode}>{request.isPending ? t("Envoi…", "جارٍ الإرسال…") : t("Envoyer le code", "إرسال الرمز")}</PrimaryButton></View></> : <><View style={{ alignItems: "center", marginTop: 25 }}><Ionicons name="chatbox-ellipses-outline" size={34} color={colors.blue} /><Text style={{ color: colors.muted, fontSize: 13, textAlign: "center", marginTop: 9 }}>{t("Code reçu par WhatsApp", "الرمز المستلم عبر واتساب")}</Text></View><TextInput value={code} onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="•  •  •  •  •  •" placeholderTextColor={colors.border} style={{ color: colors.text, fontSize: 28, fontWeight: "900", letterSpacing: 8, textAlign: "center", direction: "ltr", width: 270, alignSelf: "center", marginTop: 18, paddingBottom: 10, borderBottomWidth: 2, borderBottomColor: code.length === 6 ? colors.green : colors.blue }} /><PinBoxes value={newPin} onChange={setNewPin} inputRef={newPinRef} label={t("Nouveau code PIN", "رمز PIN الجديد")} /><PinBoxes value={confirmPin} onChange={setConfirmPin} inputRef={confirmPinRef} label={t("Confirmer le code PIN", "تأكيد رمز PIN")} /><View style={{ marginTop: 23 }}><PrimaryButton disabled={code.length !== 6 || newPin.length !== 6 || confirmPin.length !== 6 || confirm.isPending} icon="checkmark" onPress={submit}>{confirm.isPending ? t("Réinitialisation…", "جارٍ إعادة التعيين…") : t("Réinitialiser le PIN", "إعادة تعيين رمز PIN")}</PrimaryButton></View><MotionPressable onPress={resend} disabled={remaining > 0 || request.isPending} style={{ alignItems: "center", marginTop: 17 }}><Text style={{ color: remaining > 0 ? colors.muted : colors.blue, fontSize: 13, fontWeight: "800" }}>{remaining > 0 ? t(`Renvoyer dans ${remaining}s`, `إعادة الإرسال خلال ${remaining} ث`) : t("Renvoyer le code", "إعادة إرسال الرمز")}</Text></MotionPressable></>}
    </StaggeredEntrance>
    <View style={{ marginTop: "auto", paddingTop: 38 }}><MotionPressable onPress={() => router.replace("/auth/login")} style={{ alignItems: "center" }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>{t("Retour à la connexion", "العودة إلى تسجيل الدخول")}</Text></MotionPressable><Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", letterSpacing: 0.7, marginTop: 26 }}>{t("Simple. Sécurisé. Sans frontières.", "بسيط. آمن. بلا حدود.")}</Text></View>
  </View></ScrollView></ScreenContainer>;
}
