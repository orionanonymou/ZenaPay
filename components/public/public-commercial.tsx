import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";

import { BrandMark, colors, MotionPressable } from "@/components/tchadpay-ui";
import { useT } from "@/lib/app-preferences";
import { PublicShell } from "@/components/public/public-shell";
import { PublicCardVisual } from "@/components/public/public-card-visual";
import { siteConfig } from "@/components/public/site.config";
import {
  GlassCard,
  NumberBadge,
  OrbitalBackdrop,
  PublicButton,
  PublicPage,
  Reveal,
  SectionHeader,
} from "@/components/public/public-ui";

type Product = "Express" | "Standard";
const offerCopy = {
  Express: [
    "Paiements courants et besoins ponctuels.",
    "للمدفوعات اليومية والاحتياجات المؤقتة.",
    colors.orange,
  ],
  Standard: [
    "Abonnements réguliers et usages planifiés.",
    "للاشتراكات المنتظمة والاستخدامات المخطط لها.",
    colors.blue,
  ],
} as const;

function OfferCard({
  type,
  selected,
  onSelect,
}: {
  type: Product;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = useT();
  const offer = siteConfig.offers[type];
  const [description, descriptionAr, accent] = offerCopy[type];
  return (
    <MotionPressable
      onPress={onSelect}
      accessibilityRole="button"
      style={{
        flex: 1,
        minWidth: 0,
        borderRadius: 28,
        borderWidth: 1.5,
        borderColor: selected ? accent : colors.border,
        backgroundColor: colors.surface,
        overflow: "hidden",
        shadowColor: colors.navy,
        shadowOpacity: selected ? 0.12 : 0.04,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
      }}
    >
      <View
        style={{
          height: 220,
          backgroundColor: colors.navy,
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          paddingTop: 18,
        }}
      >
        <PublicCardVisual type={type} />
        <View
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            borderRadius: 100,
            paddingHorizontal: 11,
            paddingVertical: 6,
            backgroundColor: accent,
          }}
        >
          <Text style={{ color: colors.navy, fontSize: 10, fontWeight: "600" }}>
            {type}
          </Text>
        </View>
      </View>
      <View style={{ padding: 21 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{ color: colors.text, fontSize: 22, fontWeight: "600" }}
            >
              {t("Carte", "بطاقة")} {type}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 5 }}>
              {t("Durée", "المدة")} · {t(offer.duration, offer.durationAr)}
            </Text>
          </View>
          <View
            style={{
              width: 25,
              height: 25,
              borderRadius: 13,
              borderWidth: 1.5,
              borderColor: selected ? accent : colors.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {selected ? (
              <View
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 6,
                  backgroundColor: accent,
                }}
              />
            ) : null}
          </View>
        </View>
        <Text
          style={{
            color: colors.muted,
            fontSize: 13,
            lineHeight: 20,
            marginTop: 14,
          }}
        >
          {t(description, descriptionAr)}
        </Text>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginTop: 18,
          }}
        >
          {[
            ["Frais", "الرسوم", offer.fee, offer.feeAr],
            [
              "Recharge / mois",
              "الشحن / الشهر",
              offer.monthlyLimit,
              offer.monthlyLimitAr,
            ],
            ["Dépôt", "الإيداع", offer.depositLimit, offer.depositLimitAr],
          ].map(([label, labelAr, value, valueAr]) => (
            <View
              key={label}
              style={{
                flex: 1,
                minWidth: 90,
                backgroundColor: colors.bg,
                borderRadius: 14,
                padding: 11,
              }}
            >
              <Text
                style={{ color: colors.muted, fontSize: 9, fontWeight: "500" }}
              >
                {t(label, labelAr)}
              </Text>
              <Text
                style={{
                  color: accent,
                  fontSize: 13,
                  fontWeight: "600",
                  marginTop: 5,
                }}
              >
                {t(value, valueAr)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </MotionPressable>
  );
}

export function OffersPage() {
  const t = useT();
  const router = useRouter();
  const [selected, setSelected] = useState<Product>("Express");
  return (
    <PublicShell>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <PublicPage>
          <Reveal>
            <View
              style={{
                marginTop: 42,
                borderRadius: 32,
                backgroundColor: colors.navy,
                padding: 38,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <OrbitalBackdrop />
              <View style={{ zIndex: 1, maxWidth: 780 }}>
                <SectionHeader
                  light
                  eyebrow="OFFRES ZENAPAY"
                  eyebrowAr="عروض ZenaPay"
                  title="Deux cartes. Un parcours qui reste simple."
                  titleAr="بطاقتان. ومسار يبقى بسيطاً."
                  description="Choisissez le rythme qui correspond à vos usages. Les frais, plafonds et limites non validés restent clairement indiqués avant l’ouverture officielle."
                  descriptionAr="اختر الإيقاع الذي يناسب استخدامك. ستظل الرسوم والحدود والسقوف غير المعتمدة موضحة قبل الإطلاق الرسمي."
                />
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 10,
                    marginTop: 23,
                  }}
                >
                  <PublicButton onPress={() => router.push("/faq" as never)}>
                    {t("Comprendre les offres", "فهم العروض")}
                  </PublicButton>
                  <PublicButton
                    outline
                    light
                    onPress={() => router.push("/services" as never)}
                  >
                    {t("Voir les services", "عرض الخدمات")}
                  </PublicButton>
                </View>
              </View>
            </View>
          </Reveal>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 16,
              marginTop: 24,
              alignItems: "stretch",
            }}
          >
            <View style={{ flex: 1, minWidth: 300 }}>
              <OfferCard
                type="Express"
                selected={selected === "Express"}
                onSelect={() => setSelected("Express")}
              />
            </View>
            <View style={{ flex: 1, minWidth: 300 }}>
              <OfferCard
                type="Standard"
                selected={selected === "Standard"}
                onSelect={() => setSelected("Standard")}
              />
            </View>
          </View>
          <Reveal>
            <GlassCard dark style={{ marginTop: 22, position: "relative" }}>
              <OrbitalBackdrop />
              <View style={{ zIndex: 1 }}>
                <Text
                  style={{
                    color: colors.orange,
                    fontSize: 11,
                    fontWeight: "600",
                    letterSpacing: 1.5,
                  }}
                >
                  {t("TARIFS TRANSPARENTS", "تعريفات واضحة")}
                </Text>
                <Text
                  style={{
                    color: colors.white,
                    fontSize: 24,
                    fontWeight: "600",
                    marginTop: 8,
                  }}
                >
                  {t(
                    "Les tarifs seront communiqués au lancement.",
                    "سيتم الإعلان عن التعريفات عند الإطلاق.",
                  )}
                </Text>
                <Text
                  style={{
                    color: "#B9C5E0",
                    fontSize: 13,
                    lineHeight: 20,
                    marginTop: 8,
                  }}
                >
                  {t(
                    "Aucun montant métier n’est inventé sur la vitrine. Le récapitulatif contractuel de l’application fera foi avant chaque confirmation.",
                    "لا يتم اختلاق أي مبلغ تجاري في الموقع. يكون الملخص التعاقدي داخل التطبيق هو المرجع قبل كل تأكيد.",
                  )}
                </Text>
              </View>
            </GlassCard>
          </Reveal>
          <View
            style={{ marginTop: 42, paddingBottom: 30, alignItems: "center" }}
          >
            <BrandMark />
            <Text style={{ color: colors.muted, fontSize: 11, marginTop: 10 }}>
              {t(
                "Plateforme technique · distributeur de cartes virtuelles",
                "منصة تقنية · موزع للبطاقات الافتراضية",
              )}
            </Text>
          </View>
        </PublicPage>
      </ScrollView>
    </PublicShell>
  );
}

const serviceRows = [
  [
    "01",
    "Vérifier",
    "تحقق",
    "KYC avant l’accès aux cartes et aux recharges.",
    "التحقق من الهوية قبل الوصول إلى البطاقات والشحن.",
    colors.blue,
  ],
  [
    "02",
    "Choisir",
    "اختر",
    "Express ou Standard selon votre rythme.",
    "إكسبريس أو ستاندرد حسب إيقاعك.",
    colors.orange,
  ],
  [
    "03",
    "Utiliser",
    "استخدم",
    "Suivre les usages depuis l’application mobile.",
    "تابع الاستخدامات من خلال تطبيق الهاتف.",
    colors.green,
  ],
] as const;
export function ServicesPage() {
  const t = useT();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const compact = width < 760;
  return (
    <PublicShell>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <PublicPage>
          <Reveal>
            <View style={{ marginTop: 42 }}>
              <SectionHeader
                eyebrow="SERVICES ZENAPAY"
                eyebrowAr="خدمات ZenaPay"
                title="Tout ce qu’il faut pour payer sereinement."
                titleAr="كل ما تحتاجه للدفع براحة."
                description="Une plateforme technique centrée sur les cartes virtuelles, l’accompagnement et la sécurité de chaque étape."
                descriptionAr="منصة تقنية تركز على البطاقات الافتراضية والمرافقة وأمان كل مرحلة."
              />
            </View>
          </Reveal>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 16,
              marginTop: 30,
              alignItems: "stretch",
            }}
          >
            {[
              [
                "Cartes virtuelles",
                "البطاقات الافتراضية",
                "Express et Standard pour les paiements en ligne.",
                "إكسبريس وستاندرد للمدفوعات عبر الإنترنت.",
                colors.blue,
              ],
              [
                "Mobile Money",
                "الأموال عبر الهاتف",
                "Recharge Mobile Money +235 — bientôt disponible.",
                "شحن الأموال عبر الهاتف +235 — سيتوفر قريباً.",
                colors.orange,
              ],
              [
                "Sécurité",
                "الأمان",
                "Code PIN, biométrie locale et KYC.",
                "رمز PIN والقياسات الحيوية المحلية والتحقق من الهوية.",
                colors.green,
              ],
            ].map(([title, ar, body, bodyAr, tone], i) => (
              <Reveal
                key={title}
                delay={i * 80}
                style={{ flex: 1, minWidth: compact ? "100%" : 0 }}
              >
                <GlassCard style={{ height: "100%" }}>
                  <NumberBadge tone={tone as string}>{`0${i + 1}`}</NumberBadge>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 18,
                      fontWeight: "600",
                      marginTop: 14,
                    }}
                  >
                    {t(title, ar)}
                  </Text>
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 13,
                      lineHeight: 21,
                      marginTop: 8,
                    }}
                  >
                    {t(body, bodyAr)}
                  </Text>
                </GlassCard>
              </Reveal>
            ))}
          </View>
          <View
            style={{
              marginTop: 25,
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 16,
              alignItems: "stretch",
            }}
          >
            <GlassCard dark style={{ flex: 1, minWidth: compact ? "100%" : 0 }}>
              <Text
                style={{
                  color: colors.orange,
                  fontSize: 11,
                  fontWeight: "600",
                  letterSpacing: 1.4,
                }}
              >
                {t("COMMENT ÇA MARCHE", "كيف يعمل؟")}
              </Text>
              <Text
                style={{
                  color: colors.white,
                  fontSize: 25,
                  fontWeight: "600",
                  marginTop: 10,
                }}
              >
                {t("Un parcours en trois temps.", "مسار من ثلاث مراحل.")}
              </Text>
              {serviceRows.map(([number, title, ar, body, bodyAr, tone]) => (
                <View
                  key={number}
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    alignItems: "center",
                    marginTop: 19,
                  }}
                >
                  <NumberBadge tone={tone}>{number}</NumberBadge>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.white,
                        fontSize: 13,
                        fontWeight: "600",
                      }}
                    >
                      {t(title, ar)}
                    </Text>
                    <Text
                      style={{
                        color: "#B9C5E0",
                        fontSize: 11,
                        lineHeight: 17,
                        marginTop: 3,
                      }}
                    >
                      {t(body, bodyAr)}
                    </Text>
                  </View>
                </View>
              ))}
            </GlassCard>
            <GlassCard style={{ flex: 1, minWidth: compact ? "100%" : 0 }}>
              <Text
                style={{ color: colors.text, fontSize: 23, fontWeight: "600" }}
              >
                {t("Une plateforme, pas une banque.", "منصة وليست بنكاً.")}
              </Text>
              <Text
                style={{
                  color: colors.muted,
                  fontSize: 13,
                  lineHeight: 21,
                  marginTop: 10,
                }}
              >
                {t(
                  "ZenaPay agit comme une plateforme technique et un distributeur de cartes virtuelles émises par un prestataire tiers. Les opérations personnelles se font dans l’application mobile.",
                  "تعمل ZenaPay كمنصة تقنية وموزع للبطاقات الافتراضية الصادرة عن مزود خارجي. تتم العمليات الشخصية داخل تطبيق الهاتف.",
                )}
              </Text>
              <View style={{ marginTop: 20 }}>
                <PublicButton onPress={() => router.push("/offres" as never)}>
                  {t("Comparer les cartes", "مقارنة البطاقات")}
                </PublicButton>
              </View>
            </GlassCard>
          </View>
        </PublicPage>
      </ScrollView>
    </PublicShell>
  );
}
