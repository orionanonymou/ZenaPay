import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";

import {
  BrandMark,
  colors,
  GlowAccent,
  MotionPressable,
  StaggeredEntrance,
} from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";
import { PublicShell } from "@/components/public/public-shell";

type FaqItem = {
  id: string;
  category: string;
  categoryAr: string;
  question: string;
  questionAr: string;
  answer: string;
  answerAr: string;
};

const faqItems: FaqItem[] = [
  {
    id: "what-is-zenapay",
    category: "ZenaPay",
    categoryAr: "ZenaPay",
    question: "Qu’est-ce que ZenaPay ?",
    questionAr: "ما هي ZenaPay؟",
    answer:
      "ZenaPay est une plateforme technique et un distributeur de cartes virtuelles. Les cartes sont émises par un prestataire tiers ; ZenaPay ne conserve pas les fonds des clients.",
    answerAr:
      "ZenaPay منصة تقنية وموزع للبطاقات الافتراضية. تصدر البطاقات عن طريق مزود خارجي، ولا تحتفظ ZenaPay بأموال العملاء.",
  },
  {
    id: "choose-card",
    category: "Cartes",
    categoryAr: "البطاقات",
    question: "Quelle carte choisir : Express ou Standard ?",
    questionAr: "أي بطاقة أختار: إكسبريس أم ستاندرد؟",
    answer:
      "Express convient aux paiements courants et aux besoins ponctuels. Standard convient aux abonnements réguliers et aux usages planifiés. Les deux offres sont présentées avant votre décision.",
    answerAr:
      "تناسب إكسبريس المدفوعات اليومية والاحتياجات المؤقتة. تناسب ستاندرد الاشتراكات المنتظمة والاستخدامات المخطط لها. يظهر العرضان قبل اتخاذ قرارك.",
  },
  {
    id: "kyc",
    category: "Sécurité",
    categoryAr: "الأمان",
    question: "Pourquoi le KYC est-il nécessaire ?",
    questionAr: "لماذا التحقق من الهوية ضروري؟",
    answer:
      "La validation KYC est obligatoire avant la création ou la recharge d’une carte. Elle protège le compte et permet à l’administrateur autorisé de vérifier l’identité du client.",
    answerAr:
      "التحقق من الهوية إلزامي قبل إنشاء البطاقة أو شحنها. يحمي الحساب ويسمح للمسؤول المخول بالتحقق من هوية العميل.",
  },
  {
    id: "recharge",
    category: "Recharges",
    categoryAr: "الشحن",
    question: "Comment recharger une carte ?",
    questionAr: "كيف أشحن البطاقة؟",
    answer:
      "Depuis l’application, choisissez une carte, saisissez le montant puis sélectionnez le parcours Mobile Money lorsqu’il sera disponible. Le montant et les frais seront affichés avant confirmation.",
    answerAr:
      "من التطبيق، اختر البطاقة وأدخل المبلغ ثم استخدم مسار الأموال عبر الهاتف عند توفره. يظهر المبلغ والرسوم قبل التأكيد.",
  },
  {
    id: "fees",
    category: "Recharges",
    categoryAr: "الشحن",
    question: "Les frais affichés sur le site sont-ils définitifs ?",
    questionAr: "هل الرسوم المعروضة على الموقع نهائية؟",
    answer:
      "Non. Les montants de la vitrine sont indicatifs. Le récapitulatif affiché dans l’application avant chaque confirmation constitue la référence contractuelle.",
    answerAr:
      "لا. المبالغ المعروضة على الموقع تقديرية. الملخص المعروض داخل التطبيق قبل كل تأكيد هو المرجع التعاقدي.",
  },
  {
    id: "pin-biometric",
    category: "Sécurité",
    categoryAr: "الأمان",
    question: "Comment mes informations sensibles sont-elles protégées ?",
    questionAr: "كيف تتم حماية معلوماتي الحساسة؟",
    answer:
      "L’affichage des informations sensibles demande une authentification par code PIN et biométrie locale. La biométrie reste sur l’appareil et ne remplace pas les contrôles serveur.",
    answerAr:
      "يتطلب عرض المعلومات الحساسة المصادقة برمز PIN أو القياسات الحيوية المحلية. تبقى القياسات الحيوية على الجهاز ولا تحل محل ضوابط الخادم.",
  },
  {
    id: "payment-failed",
    category: "Assistance",
    categoryAr: "المساعدة",
    question: "Que faire si un paiement échoue ?",
    questionAr: "ماذا أفعل إذا فشلت عملية الدفع؟",
    answer:
      "Vérifiez le solde, l’état de la carte et sa date d’expiration. Conservez la référence de l’opération puis utilisez le support intégré à l’application si le problème continue.",
    answerAr:
      "تحقق من الرصيد وحالة البطاقة وتاريخ انتهائها. احتفظ بمرجع العملية ثم استخدم الدعم داخل التطبيق إذا استمرت المشكلة.",
  },
  {
    id: "notifications",
    category: "Assistance",
    categoryAr: "المساعدة",
    question: "Comment serai-je informé de mes opérations ?",
    questionAr: "كيف سيتم إخطاري بعملياتي؟",
    answer:
      "Les alertes et confirmations prévues sont affichées dans l’application. Les canaux de notification externes ne sont considérés comme disponibles qu’après raccordement et tests réels.",
    answerAr:
      "تظهر التنبيهات والتأكيدات المتوفرة داخل التطبيق. لا تعتبر قنوات الإشعارات الخارجية متاحة إلا بعد الربط والاختبارات الفعلية.",
  },
  {
    id: "otp",
    category: "Sécurité",
    categoryAr: "الأمان",
    question: "À quoi sert le code OTP ?",
    questionAr: "ما فائدة رمز OTP؟",
    answer:
      "Le code OTP confirme votre numéro lors du parcours d’accès ou d’inscription. Ne le partagez jamais ; les canaux externes de transmission ne sont déclarés disponibles qu’après raccordement et tests réels.",
    answerAr:
      "يؤكد رمز \u2066OTP\u2069 رقمك أثناء الدخول أو التسجيل. لا تشاركه أبداً، ولا يتم إعلان قنوات الإرسال الخارجية متاحة إلا بعد الربط والاختبارات الفعلية.",
  },
  {
    id: "receipts",
    category: "Assistance",
    categoryAr: "المساعدة",
    question: "Où retrouver le reçu d’une opération ?",
    questionAr: "أين أجد إيصال العملية؟",
    answer:
      "La référence et le détail de l’opération sont à consulter dans l’application. L’envoi de reçus par e-mail sera considéré comme disponible uniquement après raccordement et tests réels.",
    answerAr:
      "يمكنك مراجعة مرجع العملية وتفاصيلها داخل التطبيق. لن يعتبر إرسال الإيصالات عبر البريد الإلكتروني متاحاً إلا بعد الربط والاختبارات الفعلية.",
  },
];

function CTAGroup({
  secondaryPath = "/offres",
}: {
  secondaryPath?: "/offres" | "/faq";
}) {
  const router = useRouter();
  const t = useT();
  return (
    <View
      style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 20 }}
    >
      <MotionPressable
        onPress={() => router.push("/faq" as never)}
        accessibilityRole="link"
        accessibilityLabel={t("Consulter la FAQ", "عرض الأسئلة الشائعة")}
        style={{
          backgroundColor: colors.orange,
          borderRadius: 14,
          paddingHorizontal: 17,
          paddingVertical: 12,
        }}
      >
        <Text style={{ color: colors.navy, fontSize: 13, fontWeight: "600" }}>
          {t("Consulter la FAQ", "عرض الأسئلة الشائعة")}
        </Text>
      </MotionPressable>
      <MotionPressable
        onPress={() => router.push(secondaryPath as never)}
        accessibilityRole="link"
        accessibilityLabel={
          secondaryPath === "/faq"
            ? t("Voir la FAQ", "عرض الأسئلة الشائعة")
            : t("Comparer les offres", "مقارنة العروض")
        }
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 14,
          paddingHorizontal: 17,
          paddingVertical: 12,
        }}
      >
        <Text style={{ color: colors.blue, fontSize: 13, fontWeight: "600" }}>
          {secondaryPath === "/faq"
            ? t("Voir la FAQ", "عرض الأسئلة الشائعة")
            : t("Comparer les offres", "مقارنة العروض")}
        </Text>
      </MotionPressable>
    </View>
  );
}

export function AboutPage() {
  const t = useT();
  return (
    <PublicShell>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View
          style={{
            width: "100%",
            maxWidth: 1280,
            alignSelf: "center",
            paddingHorizontal: 24,
          }}
        >
          <StaggeredEntrance style={{ marginTop: 38 }}>
            <View
              style={{
                backgroundColor: colors.navy,
                borderRadius: 28,
                padding: 28,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <GlowAccent />
              <View style={{ maxWidth: 790, zIndex: 1 }}>
                <Text
                  style={{
                    color: colors.orange,
                    fontSize: 11,
                    fontWeight: "600",
                    letterSpacing: 1.1,
                  }}
                >
                  {t("À PROPOS DE ZENAPAY", "عن ZenaPay")}
                </Text>
                <Text
                  style={{
                    color: colors.white,
                    fontSize: 38,
                    lineHeight: 45,
                    fontWeight: "600",
                    marginTop: 12,
                  }}
                >
                  {t(
                    "Rendre les paiements virtuels plus simples depuis le Tchad.",
                    "جعل المدفوعات الافتراضية أبسط من تشاد.",
                  )}
                </Text>
                <Text
                  style={{
                    color: "#C9D3EA",
                    fontSize: 15,
                    lineHeight: 24,
                    marginTop: 12,
                  }}
                >
                  {t(
                    "ZenaPay construit un parcours lisible pour choisir une carte virtuelle, la recharger via Mobile Money et garder le contrôle de ses usages.",
                    "تبني ZenaPay مساراً واضحاً لاختيار بطاقة افتراضية وشحنها عبر الأموال عبر الهاتف والحفاظ على التحكم في الاستخدامات.",
                  )}
                </Text>
                <CTAGroup secondaryPath="/offres" />
              </View>
            </View>
          </StaggeredEntrance>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 14,
              marginTop: 22,
            }}
          >
            {[
              [
                "01",
                "Cartes virtuelles",
                "البطاقات الافتراضية",
                "Express et Standard pour les paiements en ligne, avec les conditions affichées avant la décision.",
                "إكسبريس وستاندرد للمدفوعات عبر الإنترنت، مع عرض الشروط قبل اتخاذ القرار.",
                colors.blue,
              ],
              [
                "02",
                "Mobile Money",
                "الأموال عبر الهاتف",
                "Des recharges avec un numéro tchadien +235 et un récapitulatif avant confirmation.",
                "الشحن باستخدام رقم تشادي \u2066+235\u2069 مع ملخص قبل التأكيد.",
                colors.orange,
              ],
              [
                "03",
                "Sécurité",
                "الأمان",
                "KYC, PIN, biométrie locale et contrôles par étape pour protéger les usages.",
                "التحقق من الهوية و\u2066PIN\u2069 والقياسات الحيوية المحلية وضوابط كل مرحلة لحماية الاستخدامات.",
                colors.green,
              ],
            ].map(([number, title, titleAr, body, bodyAr, tone]) => (
              <View
                key={number}
                style={{
                  flex: 1,
                  minWidth: 250,
                  backgroundColor: colors.surface,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: colors.border,
                  padding: 19,
                }}
              >
                <View
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 12,
                    backgroundColor:
                      tone === colors.orange
                        ? colors.orangeSoft
                        : tone === colors.green
                          ? colors.greenSoft
                          : colors.blueSoft,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: tone, fontSize: 12, fontWeight: "600" }}
                  >
                    {number}
                  </Text>
                </View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 17,
                    fontWeight: "600",
                    marginTop: 14,
                  }}
                >
                  {t(title, titleAr)}
                </Text>
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: 12,
                    lineHeight: 20,
                    marginTop: 7,
                  }}
                >
                  {t(body, bodyAr)}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={{
              marginTop: 24,
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <View
              style={{
                flex: 1,
                minWidth: 290,
                backgroundColor: colors.surface,
                borderRadius: 22,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 22,
              }}
            >
              <BrandMark />
              <Text
                style={{
                  color: colors.text,
                  fontSize: 20,
                  fontWeight: "600",
                  marginTop: 18,
                }}
              >
                {t("Notre positionnement", "تموضعنا")}
              </Text>
              <Text
                style={{
                  color: colors.muted,
                  fontSize: 13,
                  lineHeight: 21,
                  marginTop: 8,
                }}
              >
                {t(
                  "ZenaPay se positionne comme une plateforme technique et un distributeur de cartes virtuelles émises par un prestataire tiers. La plateforme ne se présente pas comme un établissement de paiement et ne conserve pas les fonds des clients.",
                  "تتموضع ZenaPay كمنصة تقنية وموزع للبطاقات الافتراضية التي يصدرها مزود خارجي. لا تقدم المنصة نفسها كمؤسسة دفع ولا تحتفظ بأموال العملاء.",
                )}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                minWidth: 290,
                backgroundColor: colors.blueSoft,
                borderRadius: 22,
                padding: 22,
              }}
            >
              <Text
                style={{
                  color: colors.blue,
                  fontSize: 11,
                  fontWeight: "600",
                  letterSpacing: 1,
                }}
              >
                {t("DIRECTION", "التوجه")}
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontSize: 20,
                  fontWeight: "600",
                  marginTop: 10,
                }}
              >
                {t(
                  "Une expérience de confiance, sans complexité inutile.",
                  "تجربة موثوقة دون تعقيد غير ضروري.",
                )}
              </Text>
              <Text
                style={{
                  color: colors.muted,
                  fontSize: 13,
                  lineHeight: 21,
                  marginTop: 8,
                }}
              >
                {t(
                  "Chaque écran doit aider à comprendre ce qui se passe : offre, frais, validation et historique. La confiance passe par la lisibilité.",
                  "يجب أن تساعد كل شاشة على فهم ما يحدث: العرض والرسوم والتأكيد والسجل. الثقة تبدأ من الوضوح.",
                )}
              </Text>
            </View>
          </View>
          <View style={{ alignItems: "center", paddingVertical: 30 }}>
            <Text
              style={{ color: colors.muted, fontSize: 12, textAlign: "center" }}
            >
              {t(
                "Pensé pour le quotidien numérique au Tchad et à N’Djaména, avec une priorité constante donnée à la sécurité.",
                "مصمم للحياة الرقمية اليومية في تشاد ونجامينا مع أولوية دائمة للأمان.",
              )}
            </Text>
          </View>
        </View>
      </ScrollView>
    </PublicShell>
  );
}

export function ContactPage() {
  const router = useRouter();
  const t = useT();
  return (
    <PublicShell>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View
          style={{
            width: "100%",
            maxWidth: 1280,
            alignSelf: "center",
            paddingHorizontal: 24,
          }}
        >
          <StaggeredEntrance style={{ marginTop: 38 }}>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 28,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 28,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <GlowAccent color={colors.orange} />
              <View style={{ maxWidth: 760, zIndex: 1 }}>
                <Text
                  style={{
                    color: colors.orange,
                    fontSize: 11,
                    fontWeight: "600",
                    letterSpacing: 1.1,
                  }}
                >
                  {t("CONTACT ET ASSISTANCE", "الاتصال والمساعدة")}
                </Text>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 38,
                    lineHeight: 45,
                    fontWeight: "600",
                    marginTop: 12,
                  }}
                >
                  {t(
                    "Une question ? Commencez par le bon parcours.",
                    "لديك سؤال؟ ابدأ بالمسار الصحيح.",
                  )}
                </Text>
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: 15,
                    lineHeight: 24,
                    marginTop: 12,
                  }}
                >
                  {t(
                    "Nous privilégions un support lié au compte afin de protéger les informations personnelles et les références d’opération.",
                    "نفضل دعماً مرتبطاً بالحساب لحماية المعلومات الشخصية ومراجع العمليات.",
                  )}
                </Text>
              </View>
            </View>
          </StaggeredEntrance>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 14,
              marginTop: 22,
            }}
          >
            {[
              [
                "Support lié au compte",
                "دعم مرتبط بالحساب",
                "Pour une opération, une carte ou un KYC, utilisez l’application mobile afin que la demande reste protégée.",
                "لعملية أو بطاقة أو تحقق من الهوية، استخدم التطبيق حتى تبقى الطلبات محمية.",
                "Consulter la FAQ",
                "عرض الأسئلة الشائعة",
                "/faq",
                colors.blue,
              ],
              [
                "Réponses immédiates",
                "إجابات فورية",
                "Consultez la FAQ pour les questions sur les offres, les recharges et la sécurité.",
                "راجع الأسئلة الشائعة حول العروض والشحن والأمان.",
                "Ouvrir la FAQ",
                "فتح الأسئلة الشائعة",
                "/faq",
                colors.orange,
              ],
              [
                "Présence au Tchad",
                "حضور في تشاد",
                "ZenaPay est pensé pour les usages tchadiens et les recharges Mobile Money avec un numéro +235.",
                "صممت ZenaPay للاستخدامات التشادية والشحن عبر الأموال عبر الهاتف باستخدام رقم \u2066+235\u2069.",
                "Découvrir ZenaPay",
                "اكتشف ZenaPay",
                "/a-propos",
                colors.green,
              ],
            ].map(
              ([
                title,
                titleAr,
                body,
                bodyAr,
                action,
                actionAr,
                path,
                tone,
              ]) => (
                <View
                  key={title}
                  style={{
                    flex: 1,
                    minWidth: 260,
                    backgroundColor: colors.surface,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: colors.border,
                    padding: 19,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 13,
                      backgroundColor:
                        tone === colors.orange
                          ? colors.orangeSoft
                          : tone === colors.green
                            ? colors.greenSoft
                            : colors.blueSoft,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{ color: tone, fontSize: 20, fontWeight: "600" }}
                    >
                      {tone === colors.orange
                        ? "?"
                        : tone === colors.green
                          ? "⌂"
                          : "✓"}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 16,
                      fontWeight: "600",
                      marginTop: 14,
                    }}
                  >
                    {t(title, titleAr)}
                  </Text>
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 12,
                      lineHeight: 20,
                      marginTop: 7,
                    }}
                  >
                    {t(body, bodyAr)}
                  </Text>
                  <MotionPressable
                    onPress={() => router.push(path as never)}
                    style={{
                      alignSelf: "flex-start",
                      marginTop: 16,
                      borderRadius: 12,
                      paddingHorizontal: 12,
                      paddingVertical: 9,
                      backgroundColor:
                        tone === colors.orange
                          ? colors.orangeSoft
                          : tone === colors.green
                            ? colors.greenSoft
                            : colors.blueSoft,
                    }}
                  >
                    <Text
                      style={{ color: tone, fontSize: 12, fontWeight: "600" }}
                    >
                      {t(action, actionAr)}
                    </Text>
                  </MotionPressable>
                </View>
              ),
            )}
          </View>
          <View
            style={{
              marginTop: 24,
              backgroundColor: colors.navy,
              borderRadius: 22,
              padding: 22,
            }}
          >
            <Text
              style={{
                color: colors.orange,
                fontSize: 11,
                fontWeight: "600",
                letterSpacing: 1,
              }}
            >
              {t("CANAL PUBLIC", "القناة العامة")}
            </Text>
            <Text
              style={{
                color: colors.white,
                fontSize: 20,
                fontWeight: "600",
                marginTop: 9,
              }}
            >
              {t(
                "Les coordonnées officielles seront publiées avec le canal sécurisé approprié.",
                "سيتم نشر معلومات الاتصال الرسمية مع القناة الآمنة المناسبة.",
              )}
            </Text>
            <Text
              style={{
                color: "#C9D3EA",
                fontSize: 13,
                lineHeight: 21,
                marginTop: 8,
              }}
            >
              {t(
                "En attendant, n’envoyez jamais de PAN, CVV, PIN ou pièce d’identité par un canal public. Utilisez l’application pour les demandes liées à votre compte.",
                "في انتظار ذلك، لا ترسل أبداً رقم البطاقة أو \u2066CVV\u2069 أو \u2066PIN\u2069 أو وثيقة هوية عبر قناة عامة. استخدم التطبيق للطلبات المرتبطة بحسابك.",
              )}
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 10,
                marginTop: 18,
              }}
            >
              <MotionPressable
                onPress={() => router.push("/faq" as never)}
                style={{
                  backgroundColor: colors.orange,
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                }}
              >
                <Text
                  style={{
                    color: colors.navy,
                    fontSize: 13,
                    fontWeight: "600",
                  }}
                >
                  {t("Consulter la FAQ", "عرض الأسئلة الشائعة")}
                </Text>
              </MotionPressable>
              <MotionPressable
                onPress={() => router.push("/faq" as never)}
                style={{
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.35)",
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                }}
              >
                <Text
                  style={{
                    color: colors.white,
                    fontSize: 13,
                    fontWeight: "600",
                  }}
                >
                  {t("Voir la FAQ", "عرض الأسئلة الشائعة")}
                </Text>
              </MotionPressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </PublicShell>
  );
}

export function FaqPage() {
  const t = useT();
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [openId, setOpenId] = useState<string | null>(faqItems[0].id);
  const categories = useMemo(
    () => [
      "all",
      ...Array.from(new Set(faqItems.map((item) => item.category))),
    ],
    [],
  );
  const visibleItems = faqItems.filter((item) => {
    const categoryMatch = category === "all" || item.category === category;
    const haystack =
      `${item.question} ${item.questionAr} ${item.answer} ${item.answerAr}`.toLocaleLowerCase();
    return (
      categoryMatch &&
      (!query.trim() || haystack.includes(query.trim().toLocaleLowerCase()))
    );
  });
  return (
    <PublicShell>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View
          style={{
            width: "100%",
            maxWidth: 1120,
            alignSelf: "center",
            paddingHorizontal: 24,
          }}
        >
          <StaggeredEntrance style={{ marginTop: 38 }}>
            <View
              style={{
                backgroundColor: colors.navy,
                borderRadius: 28,
                padding: 28,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <GlowAccent />
              <View style={{ zIndex: 1 }}>
                <Text
                  style={{
                    color: colors.orange,
                    fontSize: 11,
                    fontWeight: "600",
                    letterSpacing: 1.1,
                  }}
                >
                  {t("CENTRE D’AIDE ZENAPAY", "مركز مساعدة ZenaPay")}
                </Text>
                <Text
                  style={{
                    color: colors.white,
                    fontSize: 38,
                    lineHeight: 45,
                    fontWeight: "600",
                    marginTop: 12,
                  }}
                >
                  {t(
                    "Les réponses avant chaque décision.",
                    "الإجابات قبل كل قرار.",
                  )}
                </Text>
                <Text
                  style={{
                    color: "#C9D3EA",
                    fontSize: 15,
                    lineHeight: 24,
                    marginTop: 12,
                  }}
                >
                  {t(
                    "Trouvez les informations essentielles sur les cartes, les recharges et la sécurité de votre compte.",
                    "اعثر على المعلومات الأساسية حول البطاقات والشحن وأمان حسابك.",
                  )}
                </Text>
              </View>
            </View>
          </StaggeredEntrance>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("Rechercher une question…", "ابحث عن سؤال…")}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t(
              "Rechercher dans la FAQ",
              "البحث في الأسئلة الشائعة",
            )}
            style={{
              marginTop: 22,
              height: 52,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: query ? colors.blue : colors.border,
              backgroundColor: colors.surface,
              color: colors.text,
              paddingHorizontal: 16,
              fontSize: 14,
              writingDirection: language === "ar" ? "rtl" : "ltr",
              textAlign: language === "ar" ? "right" : "left",
            }}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingVertical: 14 }}
          >
            {categories.map((item) => {
              const active = category === item;
              const label =
                item === "all"
                  ? t("Toutes", "الكل")
                  : t(
                      item,
                      item === "Cartes"
                        ? "البطاقات"
                        : item === "Recharges"
                          ? "الشحن"
                          : item === "Sécurité"
                            ? "الأمان"
                            : item === "Assistance"
                              ? "المساعدة"
                              : "ZenaPay",
                    );
              return (
                <MotionPressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={{
                    borderRadius: 100,
                    paddingHorizontal: 14,
                    paddingVertical: 9,
                    backgroundColor: active ? colors.navy : colors.surface,
                    borderWidth: 1,
                    borderColor: active ? colors.navy : colors.border,
                  }}
                >
                  <Text
                    style={{
                      color: active ? colors.white : colors.muted,
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    {label}
                  </Text>
                </MotionPressable>
              );
            })}
          </ScrollView>
          <View style={{ gap: 10 }}>
            {visibleItems.map((item) => {
              const open = openId === item.id;
              return (
                <View
                  key={item.id}
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 17,
                    borderWidth: 1,
                    borderColor: open ? colors.blue : colors.border,
                    overflow: "hidden",
                  }}
                >
                  <MotionPressable
                    onPress={() => setOpenId(open ? null : item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={t(item.question, item.questionAr)}
                    accessibilityState={{ expanded: open }}
                    style={{
                      padding: 17,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 14,
                    }}
                  >
                    <Text
                      style={{
                        flex: 1,
                        color: colors.text,
                        fontSize: 14,
                        lineHeight: 20,
                        fontWeight: "600",
                      }}
                    >
                      {t(item.question, item.questionAr)}
                    </Text>
                    <Text
                      accessibilityElementsHidden
                      importantForAccessibility="no"
                      style={{
                        color: colors.blue,
                        fontSize: 23,
                        fontWeight: "500",
                      }}
                    >
                      {open ? "−" : "+"}
                    </Text>
                  </MotionPressable>
                  {open ? (
                    <View style={{ paddingHorizontal: 17, paddingBottom: 17 }}>
                      <View
                        style={{
                          height: 1,
                          backgroundColor: colors.border,
                          marginBottom: 12,
                        }}
                      />
                      <Text
                        style={{
                          color: colors.muted,
                          fontSize: 13,
                          lineHeight: 21,
                        }}
                      >
                        {t(item.answer, item.answerAr)}
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
          {!visibleItems.length ? (
            <View
              style={{
                alignItems: "center",
                padding: 30,
                backgroundColor: colors.surface,
                borderRadius: 17,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text
                style={{ color: colors.text, fontSize: 16, fontWeight: "600" }}
              >
                {t("Aucune réponse trouvée", "لم يتم العثور على إجابة")}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>
                {t(
                  "Essayez un autre mot-clé ou réinitialisez les filtres.",
                  "جرب كلمة أخرى أو أعد ضبط المرشحات.",
                )}
              </Text>
              <MotionPressable
                onPress={() => {
                  setQuery("");
                  setCategory("all");
                }}
                style={{
                  marginTop: 14,
                  backgroundColor: colors.blueSoft,
                  borderRadius: 12,
                  paddingHorizontal: 13,
                  paddingVertical: 9,
                }}
              >
                <Text
                  style={{
                    color: colors.blue,
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  {t("Réinitialiser", "إعادة التعيين")}
                </Text>
              </MotionPressable>
            </View>
          ) : null}
          <View
            style={{
              marginTop: 24,
              padding: 20,
              borderRadius: 20,
              backgroundColor: colors.orangeSoft,
              borderWidth: 1,
              borderColor: "#F7D39A",
            }}
          >
            <Text style={{ color: "#895B0B", fontSize: 13, lineHeight: 20 }}>
              {t(
                "Vous avez besoin d’aide avec votre compte ? Ouvrez le support dans l’application mobile pour protéger votre parcours.",
                "هل تحتاج إلى مساعدة بشأن حسابك؟ افتح الدعم داخل تطبيق الهاتف لحماية مسارك.",
              )}
            </Text>
            <CTAGroup secondaryPath="/offres" />
          </View>
        </View>
      </ScrollView>
    </PublicShell>
  );
}
