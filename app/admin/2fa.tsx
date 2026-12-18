import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { AuthBrand, colors, PrimaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { localizeBackendError, useLanguage, useT } from "@/lib/app-preferences";

export default function AdminTwoFactorScreen() {
  const t = useT();
  const { language } = useLanguage();
  const router = useRouter();
  const [code, setCode] = useState("");
  const verify = trpc.adminAuth.verify2fa.useMutation({ onSuccess: () => router.replace("/admin" as never) });
  return <ScreenContainer containerClassName="bg-[#F4F7FB]"><View style={{ flex: 1, justifyContent: "center", paddingHorizontal: 24, maxWidth: 520, width: "100%", alignSelf: "center" }}><View style={{ alignItems: "center", marginBottom: 30 }}><AuthBrand /><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, marginTop: 12 }}>{t("DOUBLE AUTHENTIFICATION", "المصادقة الثنائية")}</Text></View><View style={{ backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 24 }}><View style={{ width: 52, height: 52, borderRadius: 17, backgroundColor: colors.greenSoft, alignItems: "center", justifyContent: "center", marginBottom: 17 }}><Ionicons name="keypad-outline" size={23} color={colors.green} /></View><Text style={{ color: colors.text, fontSize: 23, fontWeight: "900" }}>{t("Confirmez votre identité", "أكد هويتك")}</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 10 }}>{t("Saisissez le code à six chiffres affiché par votre application d’authentification.", "أدخل الرمز المكوّن من ستة أرقام الظاهر في تطبيق المصادقة.")}</Text><TextInput value={code} onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" inputMode="numeric" autoFocus maxLength={6} placeholder="000000" placeholderTextColor={colors.muted} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingVertical: 15, textAlign: "center", writingDirection: "ltr", letterSpacing: 8, color: colors.text, fontSize: 22, fontWeight: "900", marginTop: 20, backgroundColor: "#FBFCFE" }} />{verify.error ? <Text style={{ color: colors.red, fontSize: 12, lineHeight: 18, marginTop: 12 }}>{localizeBackendError(verify.error, language, t("Le code est invalide ou expiré.", "الرمز غير صالح أو منتهي الصلاحية."))}</Text> : null}<View style={{ marginTop: 18 }}><PrimaryButton icon="shield-checkmark-outline" disabled={verify.isPending || code.length !== 6} onPress={() => verify.mutate({ code })}>{verify.isPending ? t("Validation…", "جارٍ التحقق…") : t("Ouvrir le back-office", "فتح لوحة الإدارة")}</PrimaryButton></View><Text style={{ color: colors.muted, fontSize: 11, textAlign: "center", lineHeight: 17, marginTop: 16 }}>{t("Le challenge expire automatiquement après quelques minutes. Aucun code n’est enregistré dans les logs.", "تنتهي صلاحية الرمز تلقائياً بعد دقائق قليلة. لا يتم تسجيل أي رمز في السجلات.")}</Text></View></View></ScreenContainer>;
}
