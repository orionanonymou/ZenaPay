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
  const { language, setLanguage } = useLanguage();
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
  const submitPin = () => { if (pin.length === 4) loginPin.mutate({ phone: `+235${phone}`, pin }); };
  const biometricLogin = async () => {
    const enabled = await isBiometricEnabled();
    if (!enabled) return Alert.alert(t("Biométrie non configurée", "البيانات الحيوية غير مهيأة"), t("Activez la biométrie dans Sécurité après votre première connexion.", "فعّل البيانات الحيوية من قسم الأمان بعد أول تسجيل دخول."));
    const result = await authenticateBiometric();
    if (!result.success) return;
    const stored = await getStoredPin();
    if (!stored) return Alert.alert(t("PIN requis", "رمز PIN مطلوب"), t("Votre PIN sécurisé est indisponible sur cet appareil.", "رمز PIN الآمن غير متاح على هذا الجهاز."));
    loginPin.mutate({ phone: `+235${phone}`, pin: stored });
  };
  const pressDigit = (digit: string) => digit === "⌫" ? setPin((value) => value.slice(0, -1)) : setPin((value) => value.length < 4 ? value + digit : value);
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
            <BrandMark />
            <Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "900", textAlign: "center", marginTop: 34 }}>{isPinStep ? t("Heureux de vous revoir", "سعيدون بعودتك") : t("Heureux de vous revoir", "سعيدون بعودتك")}</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 9, maxWidth: 310 }}>{isPinStep ? t("Confirmez votre identité pour continuer.", "أكد هويتك للمتابعة.") : t("Entrez votre numéro pour continuer.", "أدخل رقم هاتفك للمتابعة.")}</Text>
          </StaggeredEntrance>

          <StaggeredEntrance key={isPinStep ? "pin" : "phone"} distance={12} style={{ marginTop: 34 }}>
            <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, textAlign: language === "ar" ? "right" : "left" }}>{t("NUMÉRO DE TÉLÉPHONE", "رقم الهاتف")}</Text>
            <View style={{ backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", marginTop: 9, borderWidth: 1, borderColor: isPinStep ? colors.orange : valid ? colors.blue : colors.border }}>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: "900", direction: "ltr" }}>+235</Text>
              <View style={{ width: 1, height: 26, backgroundColor: colors.border, marginHorizontal: 12 }} />
              <TextInput value={phone} editable={!isPinStep} onChangeText={(value) => { setPhone(value.replace(/\D/g, "").slice(0, 8)); setRegistered(null); }} keyboardType="phone-pad" placeholder={t("66 00 00 00", "66 00 00 00")} placeholderTextColor={colors.muted} style={{ flex: 1, color: colors.text, fontSize: 18, paddingVertical: 16, direction: "ltr", textAlign: "left" }} />
            </View>

            {isPinStep ? <>
              <Text style={{ color: colors.muted, textAlign: "center", marginTop: 28, fontSize: 13 }}>{t("Votre code PIN à 4 chiffres", "رمز PIN الخاص بك المكون من 4 أرقام")}</Text>
              <View style={{ flexDirection: "row", justifyContent: "center", gap: 16, marginTop: 17, direction: "ltr" }}>{[0, 1, 2, 3].map((index) => <View key={index} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: index < pin.length ? colors.orange : colors.border }} />)}</View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 24, maxWidth: 270, alignSelf: "center", direction: "ltr" }}>{digits.map((digit) => <MotionPressable key={digit} onPress={() => pressDigit(digit)} style={{ width: 82, height: 58, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.text, fontSize: digit === "⌫" ? 25 : 24, fontWeight: "700" }}>{digit}</Text></MotionPressable>)}</View>
              <View style={{ marginTop: 12 }}><PrimaryButton disabled={pin.length !== 4 || loginPin.isPending} onPress={submitPin}>{loginPin.isPending ? t("Connexion…", "جارٍ تسجيل الدخول…") : t("Valider", "تأكيد")}</PrimaryButton></View>
              <View style={{ marginTop: 10 }}><SecondaryButton icon="finger-print" onPress={() => void biometricLogin()}>{t("S’identifier par biométrie", "تسجيل الدخول بالبيانات الحيوية")}</SecondaryButton></View>
              <MotionPressable onPress={() => Alert.alert(t("Réinitialisation du PIN", "إعادة تعيين رمز PIN"), t("Le parcours sécurisé de récupération sera disponible dans l’écran dédié.", "سيتوفر مسار الاسترداد الآمن في الشاشة المخصصة."))} style={{ alignItems: "center", marginTop: 17 }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>{t("Code PIN oublié ?", "هل نسيت رمز PIN؟")}</Text></MotionPressable>
              <MotionPressable onPress={() => setRegistered(null)} style={{ alignItems: "center", marginTop: 19 }}><Text style={{ color: colors.muted, fontSize: 13, fontWeight: "700" }}>{t("Changer de numéro", "تغيير الرقم")}</Text></MotionPressable>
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
