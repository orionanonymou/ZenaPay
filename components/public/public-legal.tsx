import { useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import {
  BrandMark,
  colors,
  MotionPressable,
  StaggeredEntrance,
} from "@/components/tchadpay-ui";
import { PublicShell } from "@/components/public/public-shell";
import { useT } from "@/lib/app-preferences";

type LegalSection = {
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
};

type LegalKind = "notice" | "privacy" | "terms";

const content: Record<
  LegalKind,
  {
    eyebrow: string;
    eyebrowAr: string;
    title: string;
    titleAr: string;
    intro: string;
    introAr: string;
    sections: LegalSection[];
  }
> = {
  notice: {
    eyebrow: "INFORMATIONS LÉGALES",
    eyebrowAr: "المعلومات القانونية",
    title: "Un cadre clair pour utiliser ZenaPay.",
    titleAr: "إطار واضح لاستخدام ZenaPay.",
    intro:
      "Cette page présente le cadre informatif de la vitrine ZenaPay. Les mentions d’identification de l’entité exploitante et les coordonnées officielles seront complétées dans la version contractuelle avant l’ouverture publique du service.",
    introAr:
      "تعرض هذه الصفحة الإطار المعلوماتي لموقع ZenaPay. ستستكمل بيانات تعريف الجهة المشغلة ومعلومات الاتصال الرسمية في النسخة التعاقدية قبل فتح الخدمة للجمهور.",
    sections: [
      {
        title: "Positionnement de ZenaPay",
        titleAr: "تموضع ZenaPay",
        body: "ZenaPay se positionne comme une plateforme technique et un distributeur de cartes virtuelles. Les cartes sont émises par un prestataire tiers. ZenaPay ne se présente pas comme un établissement de paiement et ne conserve pas les fonds des clients.",
        bodyAr:
          "تتموضع ZenaPay كمنصة تقنية وموزع للبطاقات الافتراضية. تصدر البطاقات عن طريق مزود خارجي. لا تقدم ZenaPay نفسها كمؤسسة دفع ولا تحتفظ بأموال العملاء.",
      },
      {
        title: "Périmètre public",
        titleAr: "النطاق العام",
        body: "La vitrine présente uniquement les cartes virtuelles Express et Standard ainsi que les recharges Mobile Money avec un numéro tchadien +235. Les frais et plafonds affichés sont indicatifs ; le récapitulatif contractuel dans l’application fait foi.",
        bodyAr:
          "يعرض الموقع العام البطاقات الافتراضية إكسبريس وستاندرد والشحن عبر الأموال عبر الهاتف باستخدام رقم تشادي +235 فقط. الرسوم والحدود المعروضة تقديرية، والملخص التعاقدي داخل التطبيق هو المرجع.",
      },
      {
        title: "Éditeur et coordonnées",
        titleAr: "الجهة الناشرة ومعلومات الاتصال",
        body: "Les informations d’identification de l’éditeur, l’adresse officielle et le canal de contact public seront publiés après validation juridique et raccordement du canal sécurisé approprié. Aucune coordonnée non vérifiée n’est inventée sur cette vitrine.",
        bodyAr:
          "سيتم نشر معلومات تعريف الجهة الناشرة والعنوان الرسمي وقناة الاتصال العامة بعد التحقق القانوني وربط القناة الآمنة المناسبة. لا تعرض هذه الواجهة أي معلومات اتصال غير مؤكدة.",
      },
      {
        title: "Sécurité des utilisateurs",
        titleAr: "أمان المستخدمين",
        body: "Ne partagez jamais un code OTP, un PIN, un numéro de carte ou un CVV sur un canal public. Pour une demande liée à un compte, utilisez le support protégé de l’application mobile.",
        bodyAr:
          "لا تشارك أبداً رمز OTP أو PIN أو رقم البطاقة أو CVV عبر قناة عامة. للطلبات المرتبطة بالحساب، استخدم الدعم المحمي داخل تطبيق الهاتف.",
      },
    ],
  },
  privacy: {
    eyebrow: "CONFIDENTIALITÉ",
    eyebrowAr: "الخصوصية",
    title: "Vos données sont traitées pour vous protéger.",
    titleAr: "تتم معالجة بياناتك لحمايتك.",
    intro:
      "Cette version informative décrit les principes de protection appliqués par ZenaPay. La version contractuelle finale précisera l’identité du responsable de traitement, les coordonnées officielles et les durées définitives après validation juridique.",
    introAr:
      "تصف هذه النسخة المعلوماتية مبادئ الحماية التي تطبقها ZenaPay. ستحدد النسخة التعاقدية النهائية هوية مسؤول المعالجة ومعلومات الاتصال والمدد النهائية بعد التحقق القانوني.",
    sections: [
      {
        title: "Données concernées",
        titleAr: "البيانات المعنية",
        body: "Selon le parcours utilisé, ZenaPay peut traiter les informations de compte, le numéro de téléphone, les données nécessaires au KYC, les références d’opération, les préférences de langue et les informations techniques de session.",
        bodyAr:
          "وفقاً للمسار المستخدم، قد تعالج ZenaPay معلومات الحساب ورقم الهاتف وبيانات التحقق من الهوية ومراجع العمليات وتفضيلات اللغة والمعلومات التقنية للجلسة.",
      },
      {
        title: "Finalités",
        titleAr: "الأغراض",
        body: "Ces données servent à créer et sécuriser le compte, vérifier l’identité avant une carte ou une recharge, afficher l’historique, prévenir les abus et fournir l’assistance demandée. Elles ne sont pas utilisées pour exposer des secrets de carte dans la vitrine publique.",
        bodyAr:
          "تستخدم هذه البيانات لإنشاء الحساب وتأمينه والتحقق من الهوية قبل البطاقة أو الشحن وعرض السجل ومنع إساءة الاستخدام وتقديم المساعدة المطلوبة. لا تستخدم لعرض أسرار البطاقة في الموقع العام.",
      },
      {
        title: "Documents KYC",
        titleAr: "وثائق التحقق من الهوية",
        body: "Les justificatifs KYC doivent rester dans un stockage privé et être accessibles uniquement dans le cadre des contrôles autorisés. Ils ne doivent jamais être envoyés dans un formulaire public ou un message non sécurisé.",
        bodyAr:
          "يجب أن تبقى وثائق التحقق من الهوية في تخزين خاص ولا يمكن الوصول إليها إلا ضمن الضوابط المصرح بها. لا ترسل أبداً عبر نموذج عام أو رسالة غير آمنة.",
      },
      {
        title: "Sécurité et conservation",
        titleAr: "الأمان والاحتفاظ",
        body: "ZenaPay applique une séparation entre vitrine publique et espace authentifié, des contrôles d’accès, la protection du PIN et une biométrie conservée localement sur l’appareil. Les durées de conservation détaillées seront fixées dans la version contractuelle.",
        bodyAr:
          "تطبق ZenaPay فصلاً بين الموقع العام والمساحة الموثقة وضوابط الوصول وحماية PIN وقياسات حيوية محفوظة محلياً على الجهاز. ستحدد مدد الاحتفاظ التفصيلية في النسخة التعاقدية.",
      },
      {
        title: "Demander la suppression de son compte",
        titleAr: "طلب حذف الحساب",
        body: "Dans l’application mobile, ouvrez le support lié à votre compte et demandez la suppression. Indiquez uniquement les éléments nécessaires à l’identification de la demande. Ne transmettez jamais votre PIN, CVV ou numéro complet de carte. La demande est traitée selon les obligations applicables et les opérations qui doivent être conservées.",
        bodyAr:
          "سجل الدخول إلى التطبيق وافتح الدعم المرتبط بحسابك واطلب الحذف. اذكر فقط المعلومات الضرورية لتحديد الطلب. لا ترسل أبداً PIN أو CVV أو رقم البطاقة الكامل. يعالج الطلب وفق الالتزامات المعمول بها والعمليات التي يجب الاحتفاظ بها.",
      },
    ],
  },
  terms: {
    eyebrow: "CONDITIONS D’UTILISATION",
    eyebrowAr: "شروط الاستخدام",
    title: "Les règles essentielles avant d’utiliser ZenaPay.",
    titleAr: "القواعد الأساسية قبل استخدام ZenaPay.",
    intro:
      "Ces conditions informatives décrivent le périmètre actuel de la plateforme. Les conditions générales contractuelles complètes seront finalisées avec les mentions de l’entité exploitante, du prestataire émetteur et du droit applicable avant l’ouverture publique.",
    introAr:
      "تصف شروط الاستخدام المعلوماتية هذه النطاق الحالي للمنصة. ستستكمل الشروط التعاقدية العامة ببيانات الجهة المشغلة ومزود الإصدار والقانون المعمول به قبل فتح الخدمة للجمهور.",
    sections: [
      {
        title: "Rôle de ZenaPay",
        titleAr: "دور ZenaPay",
        body: "ZenaPay fournit une interface technique et un parcours de distribution. L’émission de la carte relève d’un prestataire tiers. Les conditions de ce prestataire peuvent s’appliquer en complément des présentes informations.",
        bodyAr:
          "توفر ZenaPay واجهة تقنية ومسار توزيع. تقع مسؤولية إصدار البطاقة على مزود خارجي. قد تطبق شروط هذا المزود بالإضافة إلى هذه المعلومات.",
      },
      {
        title: "Compte et vérification",
        titleAr: "الحساب والتحقق",
        body: "L’utilisateur doit fournir des informations exactes et protéger ses moyens d’accès. Le KYC doit être validé avant de créer ou recharger une carte. ZenaPay peut demander une nouvelle vérification si les informations doivent être actualisées.",
        bodyAr:
          "يجب على المستخدم تقديم معلومات دقيقة وحماية وسائل الدخول. يجب اعتماد التحقق من الهوية قبل إنشاء البطاقة أو شحنها. قد تطلب ZenaPay تحققاً جديداً عند الحاجة إلى تحديث المعلومات.",
      },
      {
        title: "Offres, frais et recharges",
        titleAr: "العروض والرسوم والشحن",
        body: "Express et Standard sont les seules offres publiques présentées. Les montants, plafonds et frais de la vitrine sont indicatifs. L’utilisateur doit vérifier le récapitulatif de l’application avant toute confirmation de carte ou de recharge.",
        bodyAr:
          "إكسبريس وستاندرد هما العرضان العامان الوحيدان المعروضان. المبالغ والحدود والرسوم في الموقع تقديرية. يجب على المستخدم مراجعة ملخص التطبيق قبل تأكيد البطاقة أو الشحن.",
      },
      {
        title: "Usages interdits et sécurité",
        titleAr: "الاستخدامات المحظورة والأمان",
        body: "L’utilisateur ne doit pas détourner le service, contourner les contrôles KYC, partager ses codes d’accès ou utiliser une carte pour une activité illicite. Toute suspicion doit être signalée depuis le support authentifié.",
        bodyAr:
          "لا يجوز للمستخدم إساءة استخدام الخدمة أو تجاوز ضوابط التحقق من الهوية أو مشاركة رموز الدخول أو استخدام البطاقة لنشاط غير قانوني. يجب الإبلاغ عن أي اشتباه عبر الدعم الموثق.",
      },
      {
        title: "Disponibilité et intégrations",
        titleAr: "التوفر والتكاملات",
        body: "Les fonctionnalités dépendent de l’application, des prestataires et des opérateurs concernés. Les intégrations externes de notification ou d’émission ne sont considérées comme livrées qu’après raccordement et tests réels.",
        bodyAr:
          "تعتمد الوظائف على التطبيق والمزودين والمشغلين المعنيين. لا تعتبر تكاملات الإشعارات أو الإصدار الخارجية مسلمة إلا بعد الربط والاختبارات الفعلية.",
      },
    ],
  },
};

export function LegalPage({ kind }: { kind: LegalKind }) {
  const router = useRouter();
  const t = useT();
  const page = content[kind];
  return (
    <PublicShell>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View
          style={{
            width: "100%",
            maxWidth: 1180,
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
              <View style={{ zIndex: 1 }}>
                <Text
                  style={{
                    color: colors.orange,
                    fontSize: 11,
                    fontWeight: "600",
                    letterSpacing: 1.1,
                  }}
                >
                  {t(page.eyebrow, page.eyebrowAr)}
                </Text>
                <Text
                  style={{
                    color: colors.white,
                    fontSize: 36,
                    lineHeight: 44,
                    fontWeight: "600",
                    marginTop: 12,
                  }}
                >
                  {t(page.title, page.titleAr)}
                </Text>
                <Text
                  style={{
                    color: "#C9D3EA",
                    fontSize: 14,
                    lineHeight: 23,
                    marginTop: 12,
                  }}
                >
                  {t(page.intro, page.introAr)}
                </Text>
              </View>
            </View>
          </StaggeredEntrance>
          <View style={{ marginTop: 22, gap: 12 }}>
            {page.sections.map((section, index) => (
              <View
                key={section.title}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 19,
                  borderWidth: 1,
                  borderColor: colors.border,
                  padding: 19,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    gap: 11,
                    alignItems: "flex-start",
                  }}
                >
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 11,
                      backgroundColor:
                        index % 2 === 0 ? colors.blueSoft : colors.orangeSoft,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: index % 2 === 0 ? colors.blue : "#A76606",
                        fontSize: 11,
                        fontWeight: "600",
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </Text>
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      color: colors.text,
                      fontSize: 17,
                      lineHeight: 23,
                      fontWeight: "600",
                      paddingTop: 3,
                    }}
                  >
                    {t(section.title, section.titleAr)}
                  </Text>
                </View>
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: 13,
                    lineHeight: 21,
                    marginTop: 12,
                  }}
                >
                  {t(section.body, section.bodyAr)}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={{
              marginTop: 22,
              backgroundColor: colors.blueSoft,
              borderRadius: 19,
              padding: 19,
              borderWidth: 1,
              borderColor: "#C9D8FF",
            }}
          >
            <BrandMark />
            <Text
              style={{
                color: colors.text,
                fontSize: 13,
                lineHeight: 21,
                marginTop: 11,
              }}
            >
              {t(
                "Pour les parcours liés au compte, utilisez l’application mobile. Pour les informations générales, consultez les réponses publiques de ZenaPay.",
                "للمسارات المرتبطة بالحساب، استخدم تطبيق الهاتف. وللمعلومات العامة، راجع إجابات ZenaPay العامة.",
              )}
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 10,
                marginTop: 16,
              }}
            >
              <MotionPressable
                onPress={() => router.push("/faq" as never)}
                style={{
                  backgroundColor: colors.navy,
                  borderRadius: 13,
                  paddingHorizontal: 15,
                  paddingVertical: 11,
                }}
              >
                <Text
                  style={{
                    color: colors.white,
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  {t("Consulter la FAQ", "عرض الأسئلة الشائعة")}
                </Text>
              </MotionPressable>
              <MotionPressable
                onPress={() => router.push("/faq" as never)}
                style={{
                  backgroundColor: colors.white,
                  borderRadius: 13,
                  paddingHorizontal: 15,
                  paddingVertical: 11,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text
                  style={{
                    color: colors.blue,
                    fontSize: 12,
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
