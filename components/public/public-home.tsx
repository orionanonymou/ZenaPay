import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useEffect, useState } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";

import { colors, MotionPressable } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";
import { PublicDownload } from "@/components/public/public-download";
import { PublicCardVisual } from "@/components/public/public-card-visual";
import { PublicShell } from "@/components/public/public-shell";
import {
  Eyebrow,
  GlassCard,
  NumberBadge,
  OrbitalBackdrop,
  PublicButton,
  PublicPage,
  Reveal,
  SectionHeader,
} from "@/components/public/public-ui";

function ShowcaseCard({
  type,
  front,
  compact,
  reducedMotion = false,
}: {
  type: "Express" | "Standard";
  front: boolean;
  compact: boolean;
  reducedMotion?: boolean;
}) {
  const y = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion) {
      y.value = 0;
      return;
    }
    y.value = withRepeat(
      withTiming(1, { duration: type === "Express" ? 2800 : 3200 }),
      -1,
      true,
    );
  }, [reducedMotion, type, y]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateZ: type === "Express" ? "-9deg" : "8deg" },
      { scale: front ? 1.04 : 0.9 },
      { translateY: reducedMotion ? 0 : y.value * 12 - 6 },
    ],
  }));
  return (
    <Animated.View
      style={[
        { position: "absolute", zIndex: front ? 3 : 2 },
        type === "Express"
          ? { left: compact ? 0 : 35, top: compact ? 12 : 38 }
          : { right: compact ? 0 : 30, top: compact ? 125 : 0 },
        style,
      ]}
    >
      <PublicCardVisual type={type} compact={compact} front />
    </Animated.View>
  );
}

export function PublicHome() {
  const t = useT();
  const { language } = useLanguage();
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const rtl = language === "ar";
  const [active, setActive] = useState<"Express" | "Standard">("Express");
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);
  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(
      () => setActive((v) => (v === "Express" ? "Standard" : "Express")),
      4600,
    );
    return () => clearInterval(timer);
  }, [reducedMotion]);
  return (
    <PublicShell>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <PublicPage>
          <Reveal>
            <View
              style={{
                marginTop: compact ? 18 : 30,
                minHeight: compact ? 700 : 620,
                borderRadius: 36,
                overflow: "hidden",
                backgroundColor: colors.navy,
                padding: compact ? 24 : 58,
                flexDirection: compact ? "column" : "row",
                alignItems: "center",
                gap: compact ? 8 : 24,
                position: "relative",
              }}
            >
              <OrbitalBackdrop />
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  width: compact ? 270 : 430,
                  height: compact ? 270 : 430,
                  borderRadius: 300,
                  right: compact ? -70 : 60,
                  top: compact ? 230 : 90,
                  backgroundColor: "rgba(244,163,64,0.08)",
                }}
              />
              <View style={{ flex: 1, zIndex: 2, maxWidth: 620 }}>
                <Eyebrow>
                  {t(
                    "FINTECH PLATFORM · TCHAD",
                    "منصة التكنولوجيا المالية · تشاد",
                  )}
                </Eyebrow>
                <Text
                  style={{
                    color: colors.white,
                    fontFamily: "Inter, Arial, sans-serif",
                    fontSize: compact ? 42 : 64,
                    lineHeight: compact ? 50 : 70,
                    letterSpacing: -2.2,
                    fontWeight: "600",
                    marginTop: 16,
                  }}
                >
                  {t("Une nouvelle façon de payer.", "طريقة جديدة للدفع.")}
                </Text>
                <Text
                  style={{
                    color: colors.orange,
                    fontFamily: "Inter, Arial, sans-serif",
                    fontSize: compact ? 26 : 36,
                    lineHeight: compact ? 34 : 43,
                    fontWeight: "500",
                    letterSpacing: -1,
                  }}
                >
                  {t("Pensée pour le quotidien.", "مصممة للحياة اليومية.")}
                </Text>
                <Text
                  style={{
                    color: "#C4D0E8",
                    fontFamily: "Inter, Arial, sans-serif",
                    fontSize: 16,
                    lineHeight: 25,
                    fontWeight: "400",
                    marginTop: 18,
                    maxWidth: 560,
                  }}
                >
                  {t(
                    "ZenaPay rend les paiements en ligne plus lisibles grâce à deux cartes virtuelles, un parcours mobile sécurisé et une expérience conçue pour le Tchad.",
                    "تجعل ZenaPay المدفوعات عبر الإنترنت أوضح من خلال بطاقتين افتراضيتين ومسار آمن عبر الهاتف وتجربة مصممة لتشاد.",
                  )}
                </Text>
                <View
                  style={{
                    flexDirection: rtl ? "row-reverse" : "row",
                    flexWrap: "wrap",
                    gap: 10,
                    marginTop: 25,
                  }}
                >
                  <PublicButton
                    onPress={() => {
                      if (typeof document !== "undefined")
                        document
                          .getElementById("waitlist")
                          ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    {t("Être prévenu au lancement", "أبلغني عند الإطلاق")}
                  </PublicButton>
                  <PublicButton
                    outline
                    light
                    onPress={() => {
                      if (typeof document !== "undefined")
                        document
                          .getElementById("mission")
                          ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    {t("Découvrir ZenaPay", "اكتشف ZenaPay")}
                  </PublicButton>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 26,
                    marginTop: 34,
                    paddingTop: 20,
                    borderTopWidth: 1,
                    borderTopColor: "rgba(255,255,255,0.12)",
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: colors.white,
                        fontFamily: "Inter, Arial, sans-serif",
                        fontSize: 20,
                        fontWeight: "600",
                      }}
                    >
                      02
                    </Text>
                    <Text
                      style={{
                        color: "#91A1C0",
                        fontFamily: "Inter, Arial, sans-serif",
                        fontSize: 11,
                        marginTop: 3,
                      }}
                    >
                      {t("cartes virtuelles", "بطاقات افتراضية")}
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: colors.white,
                        fontFamily: "Inter, Arial, sans-serif",
                        fontSize: 20,
                        fontWeight: "600",
                      }}
                    >
                      +235
                    </Text>
                    <Text
                      style={{
                        color: "#91A1C0",
                        fontFamily: "Inter, Arial, sans-serif",
                        fontSize: 11,
                        marginTop: 3,
                      }}
                    >
                      {t("ancrage local", "حضور محلي")}
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: colors.white,
                        fontFamily: "Inter, Arial, sans-serif",
                        fontSize: 20,
                        fontWeight: "600",
                      }}
                    >
                      01
                    </Text>
                    <Text
                      style={{
                        color: "#91A1C0",
                        fontFamily: "Inter, Arial, sans-serif",
                        fontSize: 11,
                        marginTop: 3,
                      }}
                    >
                      {t("application mobile", "تطبيق الهاتف")}
                    </Text>
                  </View>
                </View>
              </View>
              <View
                style={{
                  flex: 1,
                  width: "100%",
                  minHeight: compact ? 300 : 420,
                  marginTop: compact ? 32 : 0,
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 2,
                }}
              >
                <View
                  style={{
                    width: "100%",
                    maxWidth: 620,
                    height: compact ? 310 : 420,
                    position: "relative",
                  }}
                >
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      left: "12%",
                      right: "12%",
                      bottom: compact ? 30 : 44,
                      height: compact ? 26 : 38,
                      borderRadius: 100,
                      backgroundColor: "rgba(244,163,64,0.18)",
                    }}
                  />
                  <ShowcaseCard
                    type="Express"
                    front={active === "Express"}
                    compact={compact}
                    reducedMotion={reducedMotion}
                  />
                  <ShowcaseCard
                    type="Standard"
                    front={active === "Standard"}
                    compact={compact}
                    reducedMotion={reducedMotion}
                  />
                </View>
                <Text
                  style={{
                    color: "#9DAAC5",
                    fontFamily: "Inter, Arial, sans-serif",
                    fontSize: 11,
                    marginTop: 3,
                  }}
                >
                  {t("Deux cartes, un choix clair.", "بطاقتان، اختيار واضح.")}
                </Text>
              </View>
            </View>
          </Reveal>

          <View nativeID="mission" style={{ marginTop: 22 }}>
            <Reveal>
              <SectionHeader
                eyebrow="POURQUOI ZENAPAY"
                eyebrowAr="لماذا ZenaPay"
                title="Une expérience qui commence par la clarté."
                titleAr="تجربة تبدأ بالوضوح."
                description="Avant chaque décision, ZenaPay explique l’offre, les limites indicatives et le parcours. L’application mobile exécute ensuite les opérations personnelles."
                descriptionAr="قبل كل قرار، توضح ZenaPay العرض والحدود التقديرية والمسار. ثم ينفذ تطبيق الهاتف العمليات الشخصية."
              />
            </Reveal>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 14,
                marginTop: 24,
                alignItems: "stretch",
              }}
            >
              {[
                [
                  "01",
                  "Clarté",
                  "الوضوح",
                  "Comprendre l’offre et chaque étape avant d’utiliser l’application.",
                  "فهم العرض وكل مرحلة قبل استخدام التطبيق.",
                ],
                [
                  "02",
                  "Sécurité",
                  "الأمان",
                  "KYC, code PIN, biométrie locale et contrôles adaptés à chaque usage.",
                  "التحقق من الهوية ورمز PIN والقياسات الحيوية المحلية وضوابط مناسبة لكل استخدام.",
                ],
                [
                  "03",
                  "Confiance",
                  "الثقة",
                  "Un positionnement technique clair, sans promesse non raccordée.",
                  "تموضع تقني واضح دون وعود لم يتم ربطها.",
                ],
              ].map(([n, title, titleAr, body, bodyAr], i) => (
                <Reveal
                  key={n}
                  delay={i * 90}
                  style={{ flex: 1, minWidth: compact ? "100%" : 0 }}
                >
                  <GlassCard style={{ height: "100%" }}>
                    <NumberBadge>{n}</NumberBadge>
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 19,
                        fontWeight: "600",
                        marginTop: 16,
                      }}
                    >
                      {t(title, titleAr)}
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
          </View>

          <View style={{ marginTop: 82 }}>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 30,
                alignItems: "center",
              }}
            >
              <View style={{ flex: 1, minWidth: 280 }}>
                <SectionHeader
                  eyebrow="L’OFFRE"
                  eyebrowAr="العرض"
                  title="Deux cartes. Deux rythmes. Un même niveau de contrôle."
                  titleAr="بطاقتان. إيقاعان. مستوى تحكم واحد."
                  description="Express accompagne les besoins ponctuels. Standard s’inscrit dans la durée. Les offres, frais et limites sont présentés avec transparence avant le lancement."
                  descriptionAr="ترافق إكسبريس الاحتياجات المؤقتة، بينما تناسب ستاندرد الاستخدام المستمر. تُعرض العروض والرسوم والحدود بشفافية قبل الإطلاق."
                />
                <View style={{ flexDirection: "row", gap: 10, marginTop: 22 }}>
                  <PublicButton
                    onPress={() => {
                      if (typeof document !== "undefined")
                        document
                          .getElementById("waitlist")
                          ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    {t("Rejoindre la liste", "انضم إلى القائمة")}
                  </PublicButton>
                </View>
              </View>
              <GlassCard
                dark
                style={{
                  flex: 1,
                  minWidth: 300,
                  minHeight: 280,
                  backgroundColor: "#101B3A",
                  position: "relative",
                }}
              >
                <OrbitalBackdrop />
                <View style={{ zIndex: 1 }}>
                  <Eyebrow>{t("MOBILE MONEY", "الأموال عبر الهاتف")}</Eyebrow>
                  <Text
                    style={{
                      color: colors.white,
                      fontSize: 28,
                      lineHeight: 34,
                      fontWeight: "600",
                      marginTop: 12,
                    }}
                  >
                    {t("Bientôt disponible.", "سيتوفر قريباً.")}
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
                      "Le raccordement sera annoncé uniquement après publication officielle et tests réels.",
                      "سيتم الإعلان عن الربط بعد النشر الرسمي والاختبارات الفعلية فقط.",
                    )}
                  </Text>
                  <View
                    style={{
                      marginTop: 28,
                      padding: 14,
                      borderRadius: 16,
                      backgroundColor: "rgba(255,255,255,0.08)",
                    }}
                  >
                    <Text
                      style={{
                        color: colors.orange,
                        fontSize: 12,
                        fontWeight: "600",
                      }}
                    >
                      +235
                    </Text>
                    <Text
                      style={{ color: "#B9C5E0", fontSize: 11, marginTop: 4 }}
                    >
                      {t(
                        "Recharge avec un numéro tchadien",
                        "الشحن برقم تشادي",
                      )}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </View>
          </View>

          <View style={{ marginTop: 82 }}>
            <Reveal>
              <GlassCard
                dark
                style={{ padding: compact ? 22 : 42, position: "relative" }}
              >
                <OrbitalBackdrop />
                <View
                  style={{
                    zIndex: 1,
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 30,
                    alignItems: "center",
                  }}
                >
                  <View style={{ flex: 1, minWidth: 270 }}>
                    <Eyebrow>
                      {t("SÉCURITÉ PAR CONCEPTION", "الأمان بالتصميم")}
                    </Eyebrow>
                    <Text
                      style={{
                        color: colors.white,
                        fontSize: compact ? 28 : 38,
                        lineHeight: compact ? 34 : 44,
                        fontWeight: "600",
                        marginTop: 12,
                      }}
                    >
                      {t(
                        "La confiance ne devrait jamais être une option.",
                        "الثقة لا ينبغي أن تكون خياراً.",
                      )}
                    </Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 270, gap: 14 }}>
                    {[
                      [
                        "KYC avant l’accès aux cartes",
                        "التحقق من الهوية قبل الوصول إلى البطاقات",
                      ],
                      [
                        "Code PIN et biométrie locale",
                        "رمز PIN والقياسات الحيوية المحلية",
                      ],
                      [
                        "Données sensibles protégées dans l’application",
                        "البيانات الحساسة محمية داخل التطبيق",
                      ],
                    ].map(([item, itemAr], i) => (
                      <View
                        key={item}
                        style={{
                          flexDirection: "row",
                          gap: 12,
                          alignItems: "center",
                        }}
                      >
                        <NumberBadge
                          tone={i === 1 ? colors.orange : colors.blue}
                        >{`0${i + 1}`}</NumberBadge>
                        <Text
                          style={{
                            color: "#C4D0E8",
                            fontSize: 13,
                            fontWeight: "500",
                            flex: 1,
                          }}
                        >
                          {t(item, itemAr)}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </GlassCard>
            </Reveal>
          </View>

          <View style={{ marginTop: 82 }}>
            <Reveal>
              <SectionHeader
                eyebrow="LE PARCOURS"
                eyebrowAr="المسار"
                title="Quatre étapes, du compte au premier paiement."
                titleAr="أربع مراحل، من الحساب إلى أول دفعة."
                description="Chaque étape reste lisible et protégée dans l’application mobile."
                descriptionAr="تبقى كل مرحلة واضحة ومحمية داخل تطبيق الهاتف."
              />
            </Reveal>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 14,
                marginTop: 24,
                alignItems: "stretch",
              }}
            >
              {[
                [
                  "01",
                  "Créer son compte",
                  "إنشاء الحساب",
                  "Commencer avec son numéro de téléphone.",
                  "ابدأ برقم هاتفك.",
                ],
                [
                  "02",
                  "Vérifier son identité",
                  "التحقق من الهوية",
                  "Compléter le KYC avant l’accès aux cartes.",
                  "أكمل التحقق قبل الوصول إلى البطاقات.",
                ],
                [
                  "03",
                  "Choisir sa carte",
                  "اختيار البطاقة",
                  "Comparer Express et Standard.",
                  "قارن بين إكسبريس وستاندرد.",
                ],
                [
                  "04",
                  "Recharger et payer",
                  "الشحن والدفع",
                  "Suivre les opérations depuis l’application.",
                  "تابع العمليات من التطبيق.",
                ],
              ].map(([n, title, titleAr, body, bodyAr]) => (
                <Reveal
                  key={n}
                  style={{ flex: 1, minWidth: compact ? "100%" : 200 }}
                >
                  <GlassCard style={{ height: "100%", minHeight: 145 }}>
                    <NumberBadge>{n}</NumberBadge>
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 16,
                        fontWeight: "600",
                        marginTop: 12,
                      }}
                    >
                      {t(title, titleAr)}
                    </Text>
                    <Text
                      style={{
                        color: colors.muted,
                        fontSize: 12,
                        lineHeight: 19,
                        marginTop: 6,
                      }}
                    >
                      {t(body, bodyAr)}
                    </Text>
                  </GlassCard>
                </Reveal>
              ))}
            </View>
          </View>

          <View style={{ marginTop: 82 }}>
            <Reveal>
              <SectionHeader
                eyebrow="POUR QUI"
                eyebrowAr="لمن؟"
                title="Une vitrine claire pour chaque usage."
                titleAr="واجهة واضحة لكل استخدام."
                description="Particuliers, indépendants et petites équipes retrouvent le même niveau de clarté."
                descriptionAr="يجد الأفراد والمستقلون والفرق الصغيرة المستوى نفسه من الوضوح."
              />
            </Reveal>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 14,
                marginTop: 24,
              }}
            >
              {[
                [
                  "Particuliers",
                  "الأفراد",
                  "Paiements en ligne et suivi quotidien.",
                  "مدفوعات عبر الإنترنت ومتابعة يومية.",
                ],
                [
                  "Indépendants",
                  "المستقلون",
                  "Séparer les usages et garder un historique.",
                  "فصل الاستخدامات والاحتفاظ بسجل واضح.",
                ],
                [
                  "Petites équipes",
                  "الفرق الصغيرة",
                  "Préparer des usages professionnels à venir.",
                  "الاستعداد لاستخدامات مهنية قادمة.",
                ],
              ].map(([title, titleAr, body, bodyAr]) => (
                <GlassCard key={title} style={{ flex: 1, minWidth: 220 }}>
                  <Text
                    style={{
                      color: colors.orange,
                      fontSize: 11,
                      fontWeight: "600",
                    }}
                  >
                    {t("PUBLIC", "الجمهور")}
                  </Text>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 18,
                      fontWeight: "600",
                      marginTop: 10,
                    }}
                  >
                    {t(title, titleAr)}
                  </Text>
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 13,
                      lineHeight: 20,
                      marginTop: 7,
                    }}
                  >
                    {t(body, bodyAr)}
                  </Text>
                </GlassCard>
              ))}
            </View>
          </View>

          <View style={{ marginTop: 82 }}>
            <Reveal>
              <SectionHeader
                eyebrow="ÉQUIPE ET ÉDUCATION"
                eyebrowAr="الفريق والتعليم"
                title="Une équipe présentée avec transparence."
                titleAr="فريق يقدم نفسه بشفافية."
                description="Les profils confirmés seront ajoutés avec leur accord. Les tutoriels seront publiés après validation des parcours."
                descriptionAr="ستضاف الملفات المؤكدة بعد موافقتها. تنشر الدروس بعد اعتماد المسارات."
              />
            </Reveal>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 14,
                marginTop: 24,
              }}
            >
              <GlassCard style={{ flex: 1, minWidth: 260 }}>
                <NumberBadge tone={colors.orange}>01</NumberBadge>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 18,
                    fontWeight: "600",
                    marginTop: 12,
                  }}
                >
                  {t("Porteur du projet", "حامل المشروع")}
                </Text>
                <Text
                  style={{ color: colors.muted, fontSize: 13, marginTop: 6 }}
                >
                  {t("Direction produit", "إدارة المنتج")}
                </Text>
              </GlassCard>
              <GlassCard style={{ flex: 1, minWidth: 260 }}>
                <NumberBadge tone={colors.blue}>02</NumberBadge>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 18,
                    fontWeight: "600",
                    marginTop: 12,
                  }}
                >
                  {t("Pôle technique", "الفريق التقني")}
                </Text>
                <Text
                  style={{ color: colors.muted, fontSize: 13, marginTop: 6 }}
                >
                  {t("À rejoindre", "قيد التشكيل")}
                </Text>
              </GlassCard>
              <GlassCard dark style={{ flex: 1, minWidth: 260 }}>
                <Eyebrow>{t("TUTORIELS", "الدروس")}</Eyebrow>
                <Text
                  style={{
                    color: colors.white,
                    fontSize: 18,
                    fontWeight: "600",
                    marginTop: 10,
                  }}
                >
                  {t(
                    "Guides vidéo à renseigner.",
                    "دروس فيديو ستتم إضافتها لاحقاً.",
                  )}
                </Text>
                <Text
                  style={{
                    color: "#B9C5E0",
                    fontSize: 12,
                    lineHeight: 19,
                    marginTop: 7,
                  }}
                >
                  {t(
                    "Les contenus seront publiés après validation et raccordement des parcours.",
                    "ستنشر المحتويات بعد اعتماد وربط المسارات.",
                  )}
                </Text>
              </GlassCard>
            </View>
          </View>

          <View style={{ marginTop: 82 }}>
            <Reveal>
              <SectionHeader
                eyebrow="QUESTIONS COURANTES"
                eyebrowAr="أسئلة شائعة"
                title="Les réponses essentielles, sans détour."
                titleAr="الإجابات الأساسية دون تعقيد."
                description="Retrouvez les points de départ avant de consulter la FAQ complète."
                descriptionAr="اعثر على النقاط الأساسية قبل مراجعة الأسئلة الشائعة الكاملة."
              />
            </Reveal>
            <View style={{ marginTop: 20, gap: 10 }}>
              {[
                [
                  "ZenaPay est-elle une banque ?",
                  "هل ZenaPay بنك؟",
                  "Non. ZenaPay est une plateforme technique et un distributeur de cartes virtuelles.",
                  "لا. ZenaPay منصة تقنية وموزع للبطاقات الافتراضية.",
                ],
                [
                  "Quand les recharges Mobile Money seront-elles disponibles ?",
                  "متى سيتوفر الشحن عبر الهاتف؟",
                  "Le raccordement sera annoncé après publication officielle et tests réels.",
                  "سيعلن عن الربط بعد النشر والاختبارات الفعلية.",
                ],
              ].map(([question, questionAr, answer, answerAr]) => (
                <GlassCard key={question}>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 15,
                      fontWeight: "600",
                    }}
                  >
                    {t(question, questionAr)}
                  </Text>
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 13,
                      lineHeight: 20,
                      marginTop: 7,
                    }}
                  >
                    {t(answer, answerAr)}
                  </Text>
                </GlassCard>
              ))}
            </View>
          </View>

          <View nativeID="waitlist" style={{ marginTop: 82, marginBottom: 20 }}>
            <PublicDownload />
          </View>
        </PublicPage>
      </ScrollView>
    </PublicShell>
  );
}
