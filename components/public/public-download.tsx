import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { colors, MotionPressable } from "@/components/tchadpay-ui";
import { useT } from "@/lib/app-preferences";
import { siteConfig } from "@/components/public/site.config";

export function PublicDownload({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const [contact, setContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!siteConfig.waitlistOpen) return null;
  const validContact = contact.trim().length >= 6;
  const submit = () => { if (validContact && consent) setSubmitted(true); };

  return (
    <View nativeID={compact ? undefined : "telecharger"} style={{ marginTop: compact ? 0 : 26, backgroundColor: colors.navy, borderRadius: 26, padding: compact ? 18 : 28, overflow: "hidden", position: "relative" }}>
      <View pointerEvents="none" style={{ position: "absolute", width: 220, height: 220, borderRadius: 110, right: -80, top: -110, backgroundColor: "rgba(244,163,64,0.14)" }} />
      <Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1.15 }}>{t("LANCEMENT ZENAPAY", "إطلاق ZenaPay")}</Text>
      <Text style={{ color: colors.white, fontSize: compact ? 18 : 25, lineHeight: compact ? 24 : 31, fontWeight: "900", marginTop: 8 }}>{t("Être prévenu au lancement.", "احصل على إشعار عند الإطلاق.")}</Text>
      <Text style={{ color: "#C9D3EA", fontSize: 13, lineHeight: 20, marginTop: 8, maxWidth: 760 }}>{t("Les magasins d’applications ne sont pas encore ouverts. Inscrivez-vous à la liste d’attente avec un numéro +235 ou une adresse e-mail. Aucun compte client n’est créé sur cette vitrine.", "متاجر التطبيقات غير مفتوحة بعد. سجل في قائمة الانتظار برقم +235 أو بريد إلكتروني. لا يتم إنشاء حساب عميل على هذا الموقع.")}</Text>
      {!submitted ? <><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 18, alignItems: "center" }}><TextInput value={contact} onChangeText={setContact} keyboardType="email-address" autoCapitalize="none" placeholder={t("+235 ou votre e-mail", "+235 أو بريدك الإلكتروني")} placeholderTextColor="#8E9BB7" accessibilityLabel={t("Numéro ou adresse e-mail", "رقم الهاتف أو البريد الإلكتروني")} style={{ flex: 1, minWidth: 220, height: 48, borderRadius: 14, backgroundColor: colors.white, color: colors.text, paddingHorizontal: 14, fontSize: 13 }} /><MotionPressable disabled={!validContact || !consent} onPress={submit} accessibilityRole="button" accessibilityState={{ disabled: !validContact || !consent }} style={{ borderRadius: 14, paddingHorizontal: 17, paddingVertical: 14, backgroundColor: validContact && consent ? colors.orange : "rgba(255,255,255,0.16)" }}><Text style={{ color: validContact && consent ? colors.navy : "#AAB8D6", fontSize: 12, fontWeight: "900" }}>{t("Me prévenir", "أبلغني")}</Text></MotionPressable></View><MotionPressable onPress={() => setConsent((value) => !value)} accessibilityRole="checkbox" accessibilityState={{ checked: consent }} style={{ flexDirection: "row", alignItems: "center", gap: 9, marginTop: 13 }}><View style={{ width: 19, height: 19, borderRadius: 5, borderWidth: 1, borderColor: consent ? colors.orange : "rgba(255,255,255,0.45)", backgroundColor: consent ? colors.orange : "transparent", alignItems: "center", justifyContent: "center" }}>{consent ? <Text style={{ color: colors.navy, fontSize: 13, fontWeight: "900" }}>✓</Text> : null}</View><Text style={{ flex: 1, color: "#C9D3EA", fontSize: 10, lineHeight: 16 }}>{t("J’accepte d’être contacté uniquement pour l’annonce du lancement de ZenaPay.", "أوافق على التواصل معي فقط للإعلان عن إطلاق ZenaPay.")}</Text></MotionPressable></> : <Text style={{ color: colors.orange, fontSize: 13, lineHeight: 20, fontWeight: "800", marginTop: 18 }}>{t("Votre demande a été enregistrée localement pour cette prévisualisation. Le raccordement de la liste d’attente sera activé après validation du stockage et du canal de contact.", "تم تسجيل طلبك محلياً لهذه المعاينة. سيتم تفعيل ربط قائمة الانتظار بعد اعتماد التخزين وقناة الاتصال.")}</Text>}
      <Text style={{ color: "#AAB8D6", fontSize: 10, lineHeight: 16, marginTop: 12 }}>{t("Les liens App Store et Google Play seront ajoutés uniquement après publication officielle.", "ستضاف روابط App Store وGoogle Play بعد النشر الرسمي فقط.")}</Text>
    </View>
  );
}
