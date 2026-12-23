import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import { colors, MotionPressable } from "@/components/tchadpay-ui";
import { useT } from "@/lib/app-preferences";
import { siteConfig } from "@/components/public/site.config";
import { Eyebrow, OrbitalBackdrop } from "@/components/public/public-ui";

export function PublicDownload({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const [contact, setContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  if (!siteConfig.waitlistOpen) return null;
  const valid = contact.trim().length >= 6;
  return (
    <View
      nativeID={compact ? undefined : "telecharger"}
      style={{
        backgroundColor: colors.navy,
        borderRadius: 30,
        padding: compact ? 20 : 34,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <OrbitalBackdrop />
      <View style={{ zIndex: 1 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <View style={{ flex: 1, minWidth: 260 }}>
            <Eyebrow>{t("ACCÈS ANTICIPÉ", "الوصول المبكر")}</Eyebrow>
            <Text
              style={{
                color: colors.white,
                fontSize: compact ? 24 : 34,
                lineHeight: compact ? 30 : 40,
                fontWeight: "600",
                marginTop: 10,
              }}
            >
              {t("Soyez là dès le lancement.", "كن معنا منذ الإطلاق.")}
            </Text>
            <Text
              style={{
                color: "#B9C5E0",
                fontSize: 13,
                lineHeight: 21,
                marginTop: 10,
              }}
            >
              {t(
                "Les stores ne sont pas encore ouverts. Laissez votre numéro +235 ou votre e-mail pour recevoir l’annonce officielle. Aucun compte client n’est créé sur cette vitrine.",
                "المتاجر غير مفتوحة بعد. اترك رقم +235 أو بريدك الإلكتروني لتلقي الإعلان الرسمي. لا يتم إنشاء حساب عميل على هذا الموقع.",
              )}
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              minWidth: 280,
              backgroundColor: "rgba(255,255,255,0.08)",
              borderRadius: 22,
              padding: 18,
              alignSelf: "center",
            }}
          >
            {!submitted ? (
              <>
                <TextInput
                  value={contact}
                  onChangeText={setContact}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder={t(
                    "+235 ou votre e-mail",
                    "+235 أو بريدك الإلكتروني",
                  )}
                  placeholderTextColor="#8492AF"
                  accessibilityLabel={t(
                    "Numéro ou adresse e-mail",
                    "رقم الهاتف أو البريد الإلكتروني",
                  )}
                  style={{
                    height: 50,
                    borderRadius: 14,
                    backgroundColor: colors.white,
                    color: colors.text,
                    paddingHorizontal: 14,
                    fontSize: 13,
                  }}
                />
                <MotionPressable
                  onPress={() => setConsent((v) => !v)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: consent }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 9,
                    marginTop: 13,
                  }}
                >
                  <View
                    style={{
                      width: 19,
                      height: 19,
                      borderRadius: 5,
                      borderWidth: 1,
                      borderColor: consent
                        ? colors.orange
                        : "rgba(255,255,255,0.45)",
                      backgroundColor: consent ? colors.orange : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {consent ? (
                      <Text style={{ color: colors.navy, fontWeight: "600" }}>
                        ✓
                      </Text>
                    ) : null}
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      color: "#B9C5E0",
                      fontSize: 10,
                      lineHeight: 15,
                    }}
                  >
                    {t(
                      "J’accepte d’être contacté uniquement pour l’annonce du lancement.",
                      "أوافق على التواصل معي فقط للإعلان عن الإطلاق.",
                    )}
                  </Text>
                </MotionPressable>
                <MotionPressable
                  disabled={!valid || !consent}
                  onPress={() => setSubmitted(true)}
                  style={{
                    marginTop: 15,
                    borderRadius: 14,
                    paddingVertical: 14,
                    backgroundColor:
                      valid && consent
                        ? colors.orange
                        : "rgba(255,255,255,0.14)",
                  }}
                >
                  <Text
                    style={{
                      color: valid && consent ? colors.navy : "#8492AF",
                      fontSize: 12,
                      fontWeight: "600",
                      textAlign: "center",
                    }}
                  >
                    {t(
                      "Rejoindre la liste d’attente",
                      "انضم إلى قائمة الانتظار",
                    )}
                  </Text>
                </MotionPressable>
              </>
            ) : (
              <Text
                style={{
                  color: colors.orange,
                  fontSize: 13,
                  lineHeight: 20,
                  fontWeight: "500",
                }}
              >
                {t(
                  "Votre demande a été enregistrée localement pour cette prévisualisation. Le raccordement sera activé après validation du stockage et du canal de contact.",
                  "تم تسجيل طلبك محلياً لهذه المعاينة. سيتم تفعيل الربط بعد اعتماد التخزين وقناة الاتصال.",
                )}
              </Text>
            )}
            <Text
              style={{
                color: "#8492AF",
                fontSize: 10,
                lineHeight: 15,
                marginTop: 13,
              }}
            >
              {t(
                "Les liens App Store et Google Play seront ajoutés après publication officielle.",
                "ستضاف روابط App Store وGoogle Play بعد النشر الرسمي.",
              )}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
