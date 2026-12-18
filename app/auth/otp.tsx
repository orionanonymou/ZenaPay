import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";

import { MotionPressable, AuthBrand, StaggeredEntrance, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { localizeBackendError, ltrStyle, useLanguage, useT } from "@/lib/app-preferences";
import { setRefreshToken, setSessionToken } from "@/lib/_core/auth";

import { appHomeRoute } from "@/lib/route-paths";
export default function OtpScreen() {
  const router = useRouter();
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const { phone, normalizedPhone } = useLocalSearchParams<{ phone?: string; normalizedPhone?: string }>();
  const [code, setCode] = useState("");
  const [remaining, setRemaining] = useState(60);
  const valid = code.length === 6;

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [remaining]);

  const verify = trpc.otp.verify.useMutation({
    onSuccess: async (result) => { await setSessionToken(result.accessToken); await setRefreshToken(result.refreshToken); router.replace("/auth/profile"); },
    onError: (error) => { setCode(""); Alert.alert(t("Code invalide", "رمز غير صالح"), localizeBackendError(error, language, t("Le code est invalide ou expiré. Réessayez.", "الرمز غير صالح أو منتهي الصلاحية. حاول مرة أخرى."))); },
  });
  const request = trpc.otp.request.useMutation({
    onSuccess: () => { setRemaining(60); setCode(""); Alert.alert(t("Code envoyé", "تم إرسال الرمز"), t("Un nouveau code a été envoyé sur WhatsApp.", "تم إرسال رمز جديد عبر واتساب.")); },
    onError: (error) => Alert.alert(t("Envoi impossible", "تعذر الإرسال"), localizeBackendError(error, language, t("Impossible d’envoyer un nouveau code.", "تعذر إرسال رمز جديد."))),
  });

  const changeLanguage = () => void setLanguage(language === "fr" ? "ar" : "fr");
  const resend = () => { if (normalizedPhone && remaining === 0) request.mutate({ phone: normalizedPhone, locale: language }); };
  const goToLogin = () => router.replace("/auth/login");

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
            <Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: "900", textAlign: "center", marginTop: 34 }}>{t("Créer un compte", "إنشاء حساب")}</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 9, maxWidth: 310 }}>{t("Inscrivez-vous avec un code envoyé par WhatsApp.", "سجّل باستخدام رمز يُرسل عبر واتساب.")}</Text>
          </StaggeredEntrance>

          <StaggeredEntrance distance={12} style={{ marginTop: 34 }}>
            <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, textAlign: language === "ar" ? "right" : "left" }}>{t("NUMÉRO WHATSAPP", "رقم واتساب")}</Text>
            <View style={{ backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", marginTop: 9, borderWidth: 1, borderColor: colors.blue }}>
              <Text style={[{ color: colors.text, fontSize: 17, fontWeight: "900" }, ltrStyle]}>+235</Text>
              <View style={{ width: 1, height: 26, backgroundColor: colors.border, marginHorizontal: 12 }} />
              <Text style={[{ flex: 1, color: colors.text, fontSize: 18, paddingVertical: 16 }, ltrStyle]}>{phone?.replace(/^\+235/, "") || t("Votre numéro", "رقم هاتفك")}</Text>
              <Ionicons name="logo-whatsapp" size={21} color={colors.green} />
            </View>

            <View style={{ alignItems: "center", marginTop: 30 }}>
              <View style={{ width: 66, height: 66, borderRadius: 22, backgroundColor: colors.blueSoft, alignItems: "center", justifyContent: "center" }}><Ionicons name="chatbox-ellipses-outline" size={31} color={colors.blue} /></View>
              <Text style={{ color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: "900", textAlign: "center", marginTop: 18 }}>{t("Entrez le code reçu", "أدخل الرمز الذي استلمته")}</Text>
              <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 7, maxWidth: 310 }}>{t("Saisissez le code à 6 chiffres envoyé à", "أدخل الرمز المكون من 6 أرقام المرسل إلى")}{"\n"}<Text style={{ direction: "ltr" }}>{phone || "+235"}</Text></Text>
            </View>

            <TextInput autoFocus value={code} onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="•  •  •  •  •  •" placeholderTextColor={colors.border} style={[{ color: colors.text, fontSize: 29, fontWeight: "900", letterSpacing: 8, textAlign: "center", width: "100%", maxWidth: 320, alignSelf: "center", marginTop: 24, paddingBottom: 11, borderBottomWidth: 2, borderBottomColor: valid ? colors.green : colors.blue }, ltrStyle]} />

            <MotionPressable style={{ alignItems: "center", marginTop: 20 }} disabled={request.isPending || remaining > 0} onPress={resend}>
              <Text style={{ color: remaining > 0 ? colors.muted : colors.blue, fontSize: 13, fontWeight: "800" }}>{request.isPending ? t("Envoi…", "جارٍ الإرسال…") : remaining > 0 ? t(`Renvoyer le code dans ${remaining}s`, `إعادة إرسال الرمز خلال ${remaining} ث`) : t("Renvoyer le code", "إعادة إرسال الرمز")}</Text>
            </MotionPressable>
          </StaggeredEntrance>

          <View style={{ marginTop: "auto", paddingTop: 34 }}>
            <PrimaryButton disabled={!valid || verify.isPending} icon="arrow-forward-outline" onPress={() => normalizedPhone && verify.mutate({ phone: normalizedPhone, code })}>{verify.isPending ? t("Création…", "جارٍ الإنشاء…") : t("Créer mon compte", "إنشاء حسابي")}</PrimaryButton>
            <MotionPressable onPress={goToLogin} style={{ alignItems: "center", marginTop: 19 }}><Text style={{ color: colors.blue, fontSize: 13, fontWeight: "800" }}>{t("Déjà un compte ? Se connecter", "لديك حساب بالفعل؟ تسجيل الدخول")}</Text></MotionPressable>
            <Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", letterSpacing: 0.7, marginTop: 28 }}>{t("Simple. Sécurisé. Sans frontières.", "بسيط. آمن. بلا حدود.")}</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
