import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { MotionPressable, AuthBrand, StaggeredEntrance, colors, PrimaryButton, SecondaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { authenticateBiometric, getStoredPin, isBiometricEnabled } from "@/lib/security";
import { useLanguage, useProfile, useT } from "@/lib/app-preferences";
import { setRefreshToken, setSessionToken } from "@/lib/_core/auth";

const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"];

export default function LoginScreen() {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const { profile } = useProfile();
  const t = useT();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [registered, setRegistered] = useState<boolean | null>(null);
  const valid = /^[6-9]\d{7}$/.test(phone);
  const isPinStep = registered === true;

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

  const continueFlow = () => { if (!valid || isPinStep) return; lookup.mutate({ phone: `+235${phone}` }); };
  const submitPin = () => { if (pin.length === 6) loginPin.mutate({ phone: `+235${phone}`, pin }); };
  const biometricLogin = async () => {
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
    <ScreenContainer containerClassName="bg-white">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View style={{ flex: 1, maxWidth: 440, width: "100%", alignSelf: "center", direction: language === "ar" ? "rtl" : "ltr" }}>
          <View style={{ alignItems: "flex-end" }}>
            <MotionPressable onPress={changeLanguage} accessibilityRole="button" accessibilityLabel={t("Changer de langue", "تغيير اللغة")} style={{ minWidth: 92, minHeight: 38, paddingHorizontal: 13, borderRadius: 19, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface }}>
              <Text style={{ color: colors.blue, fontSize: 12, fontWeight: "800" }}>{language === "fr" ? "العربية" : "Français"}</Text>
            </MotionPressable>
          </View>

          <StaggeredEntrance distance={10} style={{ alignItems: "center", paddingTop: 28 }}>
            <AuthBrand />
            <Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "900", textAlign: "center", marginTop: 30 }}>{isPinStep ? t(`Bonjour ${profile.fullName.split(" ")[0]}`, `مرحباً ${profile.fullName.split(" ")[0]}`) : t("Heureux de vous revoir", "سعيدون بعودتك")}</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 9, maxWidth: 310 }}>{isPinStep ? t("Veuillez saisir votre code PIN à 6 chiffres pour continuer.", "أدخل رمز PIN المكون من 6 أرقام للمتابعة.") : t("Entrez votre numéro pour continuer.", "أدخل رقم هاتفك للمتابعة.")}</Text>
          </StaggeredEntrance>

          <StaggeredEntrance key={isPinStep ? "pin" : "phone"} distance={12} style={{ marginTop: 34 }}>
            <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, textAlign: language === "ar" ? "right" : "left" }}>{t("NUMÉRO DE TÉLÉPHONE", "رقم الهاتف")}</Text>
            <View style={{ backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", marginTop: 9, borderWidth: 1, borderColor: isPinStep ? colors.orange : valid ? colors.blue : colors.border }}>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: "900", direction: "ltr" }}>+235</Text>
              <View style={{ width: 1, height: 26, backgroundColor: colors.border, marginHorizontal: 12 }} />
              <TextInput value={phone} editable={!isPinStep} onChangeText={(value) => { setPhone(value.replace(/\D/g, "").slice(0, 8)); setRegistered(null); }} keyboardType="phone-pad" placeholder={t("66 00 00 00", "66 00 00 00")} placeholderTextColor={colors.muted} style={{ flex: 1, color: colors.text, fontSize: 18, paddingVertical: 16, direction: "ltr", textAlign: "left" }} />
            </View>

            {isPinStep ? <>
              <View style={{ alignItems: "center", marginTop: 24 }}>
                <Text style={{ color: colors.muted, fontSize: 13 }}>{t("Numéro vérifié", "الرقم موثق")}</Text>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: "900", marginTop: 5, direction: "ltr" }}>+235 {phone}</Text>
                <MotionPressable onPress={() => { setPin(""); setRegistered(null); }} style={{ marginTop: 8 }}><Text style={{ color: colors.blue, fontSize: 12, fontWeight: "800" }}>{t("Changer de numéro", "تغيير الرقم")}</Text></MotionPressable>
              </View>
              <Text style={{ color: colors.muted, textAlign: "center", marginTop: 27, fontSize: 13 }}>{t("Votre code PIN à 6 chiffres", "رمز PIN الخاص بك المكون من 6 أرقام")}</Text>
              <View style={{ flexDirection: "row", justifyContent: "center", gap: 8, marginTop: 15, direction: "ltr" }}>{[0, 1, 2, 3, 4, 5].map((index) => <View key={index} style={{ width: 45, height: 54, borderRadius: 13, borderWidth: 1.5, borderColor: index < pin.length ? colors.orange : colors.border, backgroundColor: index < pin.length ? colors.orangeSoft : colors.surface, alignItems: "center", justifyContent: "center" }}><Text style={{ color: index < pin.length ? colors.orange : colors.border, fontSize: 24, fontWeight: "900" }}>{index < pin.length ? "•" : ""}</Text></View>)}</View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 24, maxWidth: 270, alignSelf: "center", direction: "ltr" }}>{digits.map((digit) => <MotionPressable key={digit} onPress={() => pressDigit(digit)} style={{ width: 82, height: 58, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.text, fontSize: digit === "⌫" ? 25 : 24, fontWeight: "700" }}>{digit}</Text></MotionPressable>)}</View>
              <View style={{ marginTop: 12 }}><PrimaryButton disabled={pin.length !== 6 || loginPin.isPending} onPress={submitPin}>{loginPin.isPending ? t("Connexion…", "جارٍ تسجيل الدخول…") : t("Valider", "تأكيد")}</PrimaryButton></View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 16 }}><View style={{ flex: 1, height: 1, backgroundColor: colors.border }} /><Text style={{ color: colors.muted, fontSize: 12 }}>{t("ou", "أو")}</Text><View style={{ flex: 1, height: 1, backgroundColor: colors.border }} /></View>
              <View style={{ alignItems: "center", marginTop: 4, marginBottom: 7 }}><MotionPressable onPress={() => void biometricLogin()} accessibilityLabel={t("S’identifier par biométrie", "تسجيل الدخول بالبيانات الحيوية")} style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: colors.blue, alignItems: "center", justifyContent: "center" }}><Ionicons name="finger-print" size={38} color={colors.white} /></MotionPressable><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800", marginTop: 9 }}>{t("S’identifier par biométrie", "تسجيل الدخول بالبيانات الحيوية")}</Text></View>
              <MotionPressable onPress={() => router.push({ pathname: "/auth/pin-reset", params: { phone: `+235${phone}` } })} style={{ alignItems: "center", marginTop: 17 }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>{t("Code PIN oublié ?", "هل نسيت رمز PIN؟")}</Text></MotionPressable>
            </> : <>
              <View style={{ marginTop: 26 }}><PrimaryButton disabled={!valid || busy} icon="arrow-forward-outline" onPress={continueFlow}>{busy ? t("Vérification…", "جارٍ التحقق…") : t("Continuer", "متابعة")}</PrimaryButton></View>
              <MotionPressable onPress={continueFlow} disabled={!valid || busy} style={{ alignItems: "center", marginTop: 18 }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>{t("Pas encore de compte ? S’inscrire", "ليس لديك حساب؟ سجّل الآن")}</Text></MotionPressable>
            </>}
          </StaggeredEntrance>

          <View style={{ alignItems: "center", marginTop: "auto", paddingTop: 42 }}>
            <Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", letterSpacing: 0.7 }}>{t("Simple. Sécurisé. Sans frontières.", "بسيط. آمن. بلا حدود.")}</Text>
            {!isPinStep ? <MotionPressable onPress={() => router.back()} style={{ alignItems: "center", marginTop: 20 }}><Ionicons name="arrow-back" size={17} color={colors.muted} /><Text style={{ color: colors.muted, marginTop: 4, fontSize: 13 }}>{t("Retour", "رجوع")}</Text></MotionPressable> : null}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
