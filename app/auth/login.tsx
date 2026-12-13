import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { MotionPressable, BrandMark, StaggeredEntrance, colors, PrimaryButton, SecondaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { authenticateBiometric, getStoredPin, isBiometricEnabled } from "@/lib/security";
import { useLanguage, useT } from "@/lib/app-preferences";
import { setRefreshToken, setSessionToken } from "@/lib/_core/auth";

const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"];

export default function LoginScreen() {
  const router = useRouter();
  const { language } = useLanguage();
  const t = useT();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [registered, setRegistered] = useState<boolean | null>(null);
  const valid = /^[6-9]\d{7}$/.test(phone);
  const lookup = trpc.auth.lookupPhone.useMutation({
    onSuccess: (result) => { setRegistered(result.registered); setPin(""); if (!result.registered) requestOtp.mutate({ phone: `+235${phone}`, locale: language }); },
    onError: (error) => Alert.alert(t("Numéro invalide", "رقم غير صالح"), error.message === "PHONE_CHAD_INVALID" ? t("Saisissez un numéro tchadien valide.", "أدخل رقم هاتف تشادياً صالحاً.") : t("Impossible de vérifier ce numéro.", "تعذر التحقق من هذا الرقم.")),
  });
  const requestOtp = trpc.otp.request.useMutation({
    onSuccess: (result) => router.push({ pathname: "/auth/otp", params: { phone: result.maskedPhone, normalizedPhone: `+235${phone}` } }),
    onError: (error) => Alert.alert(t("Code indisponible", "الرمز غير متاح"), error.message),
  });
  const loginPin = trpc.auth.loginPin.useMutation({
    onSuccess: async (result) => { await setSessionToken(result.accessToken); await setRefreshToken(result.refreshToken); router.replace("/(tabs)"); },
    onError: (error) => { setPin(""); Alert.alert(t("Connexion refusée", "تم رفض تسجيل الدخول"), error.message === "PIN_LOGIN_INVALID" ? t("Numéro ou PIN incorrect.", "الرقم أو رمز PIN غير صحيح.") : error.message); },
  });
  const continueFlow = () => { if (!valid) return; if (registered === true) return; lookup.mutate({ phone: `+235${phone}` }); };
  const submitPin = () => { if (pin.length === 4) loginPin.mutate({ phone: `+235${phone}`, pin }); };
  const biometricLogin = async () => { const enabled = await isBiometricEnabled(); if (!enabled) return Alert.alert(t("Biométrie non configurée", "البيانات الحيوية غير مهيأة"), t("Activez la biométrie dans Sécurité après votre première connexion.", "فعّل البيانات الحيوية من قسم الأمان بعد أول تسجيل دخول.")); const result = await authenticateBiometric(); if (!result.success) return; const stored = await getStoredPin(); if (!stored) return Alert.alert(t("PIN requis", "رمز PIN مطلوب"), t("Votre PIN sécurisé est indisponible sur cet appareil.", "رمز PIN الآمن غير متاح على هذا الجهاز.")); loginPin.mutate({ phone: `+235${phone}`, pin: stored }); };
  const pressDigit = (digit: string) => digit === "⌫" ? setPin((value) => value.slice(0, -1)) : setPin((value) => value.length < 4 ? value + digit : value);

  return <ScreenContainer containerClassName="bg-[#071936]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }} keyboardShouldPersistTaps="handled"><View style={{ alignItems: "center", paddingTop: 24 }}><BrandMark /><Text style={{ color: colors.white, fontSize: 27, fontWeight: "900", marginTop: 34 }}>{registered ? t("Bon retour sur ZenaPay", "مرحباً بعودتك إلى ZenaPay") : t("Bienvenue sur ZenaPay", "مرحباً بك في ZenaPay")}</Text><Text style={{ color: "#B9C6E1", fontSize: 14, textAlign: "center", lineHeight: 21, marginTop: 10, maxWidth: 320 }}>{registered ? t("Saisissez votre code PIN pour accéder à votre compte.", "أدخل رمز PIN للوصول إلى حسابك.") : t("Entrez votre numéro pour commencer.", "أدخل رقم هاتفك للبدء.")}</Text></View>
    <View style={{ marginTop: 28 }}><Text style={{ color: "#B9C6E1", fontSize: 11, fontWeight: "800", letterSpacing: 1 }}>{t("NUMÉRO DE TÉLÉPHONE", "رقم الهاتف")}</Text><View style={{ backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", marginTop: 8, borderWidth: 1, borderColor: registered !== null ? colors.orange : "rgba(255,255,255,0.16)" }}><Text style={{ color: colors.white, fontSize: 17, fontWeight: "800" }}>+235</Text><TextInput value={phone} editable={registered !== true} onChangeText={(value) => { setPhone(value.replace(/\D/g, "").slice(0, 8)); setRegistered(null); }} keyboardType="phone-pad" placeholder={t("66 00 00 00", "66 00 00 00")} placeholderTextColor="#8795B3" style={{ flex: 1, color: colors.white, fontSize: 18, paddingVertical: 16, marginLeft: 9, direction: "ltr", textAlign: "left" }} /></View></View>
    <StaggeredEntrance key={registered === true ? "pin" : "phone"} distance={8}>{registered === true ? <><Text style={{ color: "#B9C6E1", textAlign: "center", marginTop: 28, fontSize: 13 }}>{t("Votre code PIN à 4 chiffres", "رمز PIN الخاص بك المكون من 4 أرقام")}</Text><View style={{ flexDirection: "row", justifyContent: "center", gap: 16, marginTop: 17 }}>{[0,1,2,3].map((index) => <View key={index} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: index < pin.length ? colors.orange : "#52627F" }} />)}</View><View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 24, maxWidth: 270, alignSelf: "center" }}>{digits.map((digit) => <MotionPressable key={digit} onPress={() => pressDigit(digit)} style={{ width: 82, height: 58, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.white, fontSize: digit === "⌫" ? 25 : 24, fontWeight: "700" }}>{digit}</Text></MotionPressable>)}</View><View style={{ marginTop: 12 }}><PrimaryButton disabled={pin.length !== 4 || loginPin.isPending} onPress={submitPin}>{loginPin.isPending ? t("Connexion…", "جارٍ تسجيل الدخول…") : t("Se connecter", "تسجيل الدخول")}</PrimaryButton></View><View style={{ marginTop: 10 }}><SecondaryButton icon="finger-print" onPress={() => void biometricLogin()}>{t("Utiliser la biométrie", "استخدام البيانات الحيوية")}</SecondaryButton></View><MotionPressable onPress={() => Alert.alert(t("Réinitialisation du PIN", "إعادة تعيين رمز PIN"), t("Un parcours sécurisé de récupération sera disponible après vérification OTP.", "سيتوفر مسار استرداد آمن بعد التحقق عبر OTP."))} style={{ alignItems: "center", marginTop: 17 }}><Text style={{ color: "#D5DDF0", fontSize: 13, fontWeight: "700" }}>{t("PIN oublié ?", "هل نسيت رمز PIN؟")}</Text></MotionPressable></> : <View style={{ marginTop: 26 }}><PrimaryButton disabled={!valid || lookup.isPending || requestOtp.isPending} icon="arrow-forward-outline" onPress={continueFlow}>{lookup.isPending || requestOtp.isPending ? t("Vérification…", "جارٍ التحقق…") : t("Continuer", "متابعة")}</PrimaryButton><Text style={{ color: "#93A2BF", fontSize: 12, lineHeight: 18, textAlign: "center", marginTop: 14 }}>{t("Un nouveau numéro recevra un code OTP pour créer son compte.", "سيتلقى الرقم الجديد رمز OTP لإنشاء حسابه.")}</Text></View>}</StaggeredEntrance>
    {registered === null && <MotionPressable onPress={() => router.back()} style={{ alignItems: "center", marginTop: 25 }}><Ionicons name="arrow-back" size={18} color="#B9C6E1" /><Text style={{ color: "#B9C6E1", marginTop: 5 }}>{t("Retour", "رجوع")}</Text></MotionPressable>}
  </ScrollView></ScreenContainer>;
}
