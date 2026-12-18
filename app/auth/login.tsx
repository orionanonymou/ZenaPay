import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";

import { MotionPressable, AuthBrand, StaggeredEntrance, colors, PrimaryButton, SecondaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { authenticateBiometric, getStoredPin, isBiometricEnabled } from "@/lib/security";
import { localizeBackendError, ltrStyle, useLanguage, useProfile, useT } from "@/lib/app-preferences";
import { setRefreshToken, setSessionToken } from "@/lib/_core/auth";
import { formatIdentityGreeting, getIdentityGreeting, getPinLoginErrorMessage } from "@/lib/auth-presentation";

import { appHomeRoute } from "@/lib/route-paths";
const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"];
const pinKeypadRows = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "0", "⌫"]];

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ preview?: string; phone?: string }>();
  const previewIdentity = params.preview === "identity";
  const previewPhone = (params.phone ?? "66421890").replace(/\D/g, "").replace(/^235/, "").slice(0, 8);
  const { language, setLanguage } = useLanguage();
  const { profile } = useProfile();
  const t = useT();
  const { width: viewportWidth } = useWindowDimensions();
  const identityScale = Math.min(1, Math.max(0.62, viewportWidth / 608));
  const identitySize = (value: number) => Math.round(value * identityScale);
  const [phone, setPhone] = useState(previewIdentity ? previewPhone : "");
  const [pin, setPin] = useState("");
  const [registered, setRegistered] = useState<boolean | null>(previewIdentity ? true : null);
  const valid = /^[6-9]\d{7}$/.test(phone);
  const isPinStep = registered === true;
  const greeting = getIdentityGreeting({ fullName: profile.fullName, profilePhone: profile.phone, enteredPhone: phone });

  const lookup = trpc.auth.lookupPhone.useMutation({
    onSuccess: (result) => { setRegistered(result.registered); setPin(""); if (!result.registered) requestOtp.mutate({ phone: `+235${phone}`, locale: language }); },
    onError: (error) => Alert.alert(t("Numéro invalide", "رقم غير صالح"), localizeBackendError(error, language, t("Impossible de vérifier ce numéro.", "تعذر التحقق من هذا الرقم."))),
  });
  const requestOtp = trpc.otp.request.useMutation({
    onSuccess: (result) => router.push({ pathname: "/auth/otp", params: { phone: result.maskedPhone, normalizedPhone: `+235${phone}` } }),
    onError: (error) => Alert.alert(t("Code indisponible", "الرمز غير متاح"), localizeBackendError(error, language, t("Impossible d’envoyer le code pour le moment.", "تعذر إرسال الرمز حالياً."))),
  });
  const loginPin = trpc.auth.loginPin.useMutation({
    onSuccess: async (result) => { await setSessionToken(result.accessToken); await setRefreshToken(result.refreshToken); router.replace(appHomeRoute as never); },
    onError: (error) => { setPin(""); Alert.alert(t("Connexion refusée", "تم رفض تسجيل الدخول"), getPinLoginErrorMessage(error.message, language)); },
  });

  const continueFlow = () => { if (!valid || isPinStep) return; lookup.mutate({ phone: `+235${phone}` }); };
  const submitPin = () => { if (pin.length !== 6) return; if (previewIdentity) return Alert.alert(t("Aperçu de l’écran", "معاينة الشاشة"), t("Cet écran est présenté sans envoyer de demande d’authentification.", "يتم عرض هذه الشاشة دون إرسال طلب مصادقة.")); loginPin.mutate({ phone: `+235${phone}`, pin }); };
  const biometricLogin = async () => {
    if (previewIdentity) return Alert.alert(t("Aperçu de l’écran", "معاينة الشاشة"), t("La biométrie sera utilisée lors d’une connexion réelle.", "سيتم استخدام البيانات الحيوية عند تسجيل الدخول الفعلي."));
    const enabled = await isBiometricEnabled();
    if (!enabled) return Alert.alert(t("Biométrie non configurée", "البيانات الحيوية غير مهيأة"), t("Activez la biométrie dans Sécurité après votre première connexion.", "فعّل البيانات الحيوية من قسم الأمان بعد أول تسجيل دخول."));
    const result = await authenticateBiometric();
    if (!result.success) return;
    const stored = await getStoredPin();
    if (!stored) return Alert.alert(t("PIN requis", "رمز PIN مطلوب"), t("Votre PIN sécurisé est indisponible sur cet appareil.", "رمز PIN الآمن غير متاح على هذا الجهاز."));
    loginPin.mutate({ phone: `+235${phone}`, pin: stored });
  };
  const pressDigit = (digit: string) => digit === "⌫" ? setPin((value) => value.slice(0, -1)) : setPin((value) => value.length < 6 ? value + digit : value);
  const changeLanguage = () => void setLanguage(language === "fr" ? "ar" : "fr");
  const busy = lookup.isPending || requestOtp.isPending;

  return (
    <ScreenContainer containerClassName={isPinStep ? "bg-[#073D2E]" : "bg-white"}>
      {isPinStep && <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 230, overflow: "hidden", backgroundColor: "#073D2E" }}><View style={{ position: "absolute", width: 250, height: 250, borderRadius: 125, borderWidth: 22, borderColor: "rgba(20, 105, 76, 0.48)", left: -105, top: -88 }} /><View style={{ position: "absolute", width: 310, height: 310, borderRadius: 155, borderWidth: 14, borderColor: "rgba(222, 180, 70, 0.95)", right: -168, top: -208 }} /><View style={{ position: "absolute", width: 250, height: 250, borderRadius: 125, borderWidth: 18, borderColor: "rgba(18, 89, 65, 0.58)", right: -80, top: -120 }} /><View style={{ position: "absolute", width: 2, height: 120, backgroundColor: "rgba(222, 180, 70, 0.7)", left: 176, top: -2, transform: [{ rotate: "8deg" }] }} /></View>}
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: isPinStep ? 0 : 24, paddingTop: 18, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View style={{ flex: 1, maxWidth: isPinStep ? 608 : 440, width: "100%", alignSelf: "center", direction: language === "ar" ? "rtl" : "ltr", ...(isPinStep ? { marginTop: identitySize(194), backgroundColor: colors.white, borderTopLeftRadius: identitySize(38), borderTopRightRadius: identitySize(38), paddingHorizontal: identitySize(24), paddingTop: identitySize(38), minHeight: identitySize(1070) } : {}) }}>
          <View style={{ alignItems: "flex-end", ...(isPinStep ? { display: "none" } : {}) }}>
            <MotionPressable onPress={changeLanguage} accessibilityRole="button" accessibilityLabel={t("Changer de langue", "تغيير اللغة")} style={{ minWidth: 92, minHeight: 38, paddingHorizontal: 13, borderRadius: 19, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface }}>
              <Text style={{ color: colors.blue, fontSize: 12, fontWeight: "800" }}>{language === "fr" ? "العربية" : "Français"}</Text>
            </MotionPressable>
          </View>

          <StaggeredEntrance distance={10} style={{ alignItems: "center", paddingTop: isPinStep ? 0 : 28 }}>
            <AuthBrand tagline={isPinStep} scale={identityScale} />
            <Text style={{ color: colors.text, fontSize: isPinStep ? identitySize(36) : 28, lineHeight: isPinStep ? identitySize(44) : 36, fontWeight: "900", textAlign: "center", marginTop: isPinStep ? identitySize(35) : 30 }}>{isPinStep ? formatIdentityGreeting(greeting, language) : t("Heureux de vous revoir", "سعيدون بعودتك")}</Text>
            <Text style={{ color: colors.muted, fontSize: isPinStep ? identitySize(24) : 15, lineHeight: isPinStep ? identitySize(30) : 23, textAlign: "center", marginTop: identitySize(9), maxWidth: isPinStep ? identitySize(560) : 340 }}>{isPinStep ? t("Veuillez saisir votre code PIN pour continuer.", "أدخل رمز PIN للمتابعة.") : t("Entrez votre numéro pour continuer.", "أدخل رقم هاتفك للمتابعة.")}</Text>
          </StaggeredEntrance>

          <StaggeredEntrance key={isPinStep ? "pin" : "phone"} distance={12} style={{ marginTop: isPinStep ? identitySize(38) : 34 }}>
            {!isPinStep && <><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, textAlign: language === "ar" ? "right" : "left" }}>{t("NUMÉRO DE TÉLÉPHONE", "رقم الهاتف")}</Text>
            <View style={{ backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", marginTop: 9, borderWidth: 1, borderColor: valid ? colors.blue : colors.border }}>
              <Text style={[{ color: colors.text, fontSize: 17, fontWeight: "900" }, ltrStyle]}>+235</Text>
              <View style={{ width: 1, height: 26, backgroundColor: colors.border, marginHorizontal: 12 }} />
              <TextInput value={phone} editable={!isPinStep} onChangeText={(value) => { setPhone(value.replace(/\D/g, "").slice(0, 8)); setRegistered(null); }} keyboardType="phone-pad" placeholder={t("66 00 00 00", "66 00 00 00")} placeholderTextColor={colors.muted} style={[{ flex: 1, color: colors.text, fontSize: 18, paddingVertical: 16 }, ltrStyle]} />
            </View></>}

            {isPinStep ? <>
              <View style={{ flexDirection: "row", justifyContent: "center", gap: identitySize(20), marginTop: identitySize(7), direction: "ltr" }}>{[0, 1, 2, 3, 4, 5].map((index) => <View key={index} style={{ width: identitySize(31), height: identitySize(31), borderRadius: identitySize(17), borderWidth: identitySize(2.5), borderColor: index < pin.length ? "#0B684F" : "#817650", alignItems: "center", justifyContent: "center" }}><View style={{ width: identitySize(7), height: identitySize(7), borderRadius: identitySize(4), backgroundColor: index < pin.length ? "#0B684F" : "transparent" }} /></View>)}</View>
              <View style={{ alignSelf: "center", marginTop: identitySize(40), direction: "ltr" }}>{pinKeypadRows.map((row, rowIndex) => <View key={`pin-row-${rowIndex}`} style={{ flexDirection: "row", width: identitySize(390), maxWidth: "100%" }}>{row.map((digit, columnIndex) => digit ? <Pressable key={`${digit}-${rowIndex}-${columnIndex}`} onPress={() => pressDigit(digit)} style={{ width: identitySize(130), height: identitySize(104), alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.text, fontSize: digit === "⌫" ? identitySize(36) : identitySize(40), fontWeight: "700" }}>{digit === "⌫" ? "⌫" : digit}</Text></Pressable> : <View key={`empty-${rowIndex}-${columnIndex}`} style={{ width: identitySize(130), height: identitySize(104) }} />)}</View>)}</View>
              <View style={{ alignItems: "center", marginTop: identitySize(18) }}><MotionPressable onPress={() => void biometricLogin()} accessibilityLabel={t("S’identifier par biométrie", "تسجيل الدخول بالبيانات الحيوية")} style={{ width: identitySize(120), height: identitySize(120), borderRadius: identitySize(60), backgroundColor: "#0B684F", borderWidth: identitySize(10), borderColor: "#DCEBE5", alignItems: "center", justifyContent: "center", shadowColor: "#0B684F", shadowOpacity: 0.22, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 5 }}><Ionicons name="finger-print" size={identitySize(62)} color="#D9B84E" /></MotionPressable></View>
              <MotionPressable onPress={() => router.push({ pathname: "/auth/pin-reset", params: { phone: `+235${phone}` } })} style={{ alignItems: "center", marginTop: identitySize(12) }}><Text style={{ color: colors.text, fontSize: identitySize(18), fontWeight: "600", textDecorationLine: "underline" }}>{t("Code PIN oublié ?", "هل نسيت رمز PIN؟")}</Text></MotionPressable>
            </> : <>
              <View style={{ marginTop: 26 }}><PrimaryButton disabled={!valid || busy} icon="arrow-forward-outline" onPress={continueFlow}>{busy ? t("Vérification…", "جارٍ التحقق…") : t("Continuer", "متابعة")}</PrimaryButton></View>
              <MotionPressable onPress={continueFlow} disabled={!valid || busy} style={{ alignItems: "center", marginTop: 18 }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>{t("Pas encore de compte ? S’inscrire", "ليس لديك حساب؟ سجّل الآن")}</Text></MotionPressable>
            </>}
          </StaggeredEntrance>

          <View style={{ alignItems: "center", marginTop: "auto", paddingTop: isPinStep ? 18 : 42 }}>
            <Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", letterSpacing: 0.7 }}>{t("Simple. Sécurisé. Sans frontières.", "بسيط. آمن. بلا حدود.")}</Text>
            {!isPinStep ? <MotionPressable onPress={() => router.back()} style={{ alignItems: "center", marginTop: 20 }}><Ionicons name="arrow-back" size={17} color={colors.muted} /><Text style={{ color: colors.muted, marginTop: 4, fontSize: 13 }}>{t("Retour", "رجوع")}</Text></MotionPressable> : null}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
