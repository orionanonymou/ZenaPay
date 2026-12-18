import { useRouter } from "expo-router";
import { Image, Text, View } from "react-native";

import { colors, GlowAccent, MotionPressable, StaggeredEntrance } from "@/components/tchadpay-ui";
import { useLanguage, useT } from "@/lib/app-preferences";
import { PublicShell } from "@/components/public/public-shell";

export function PublicHome() {
  const router = useRouter();
  const t = useT();
  const { language } = useLanguage();
  const rtl = language === "ar";

  return <PublicShell>
    <View style={{ width: "100%", maxWidth: 1180, alignSelf: "center", paddingHorizontal: 24 }}>
      <StaggeredEntrance style={{ marginTop: 40 }}>
        <View style={{ minHeight: 450, borderRadius: 30, overflow: "hidden", backgroundColor: colors.navy, padding: 28, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 28, position: "relative" }}>
          <GlowAccent color={colors.orange} />
          <View style={{ flex: 1, minWidth: 290, maxWidth: 570, zIndex: 1 }}>
            <Text style={{ color: colors.orange, fontSize: 11, fontWeight: "900", letterSpacing: 1.4 }}>{t("PLATEFORME FINTECH TCHADIENNE", "منصة التكنولوجيا المالية التشادية")}</Text>
            <Text style={{ color: colors.white, fontSize: 42, lineHeight: 48, fontWeight: "900", marginTop: 15 }}>{t("Votre argent, vos règles.", "أموالك، قواعدك.")}</Text>
            <Text style={{ color: "#C9D3EA", fontSize: 16, lineHeight: 25, marginTop: 16, maxWidth: 500 }}>{t("Des cartes virtuelles simples à utiliser et des recharges Mobile Money sécurisées, pensées pour le quotidien au Tchad.", "بطاقات افتراضية سهلة الاستخدام وشحن آمن عبر الأموال عبر الهاتف، مصممة للحياة اليومية في تشاد.")}</Text>
            <View style={{ flexDirection: rtl ? "row-reverse" : "row", flexWrap: "wrap", gap: 10, marginTop: 25 }}><MotionPressable onPress={() => router.push("/offres" as never)} style={{ backgroundColor: colors.orange, borderRadius: 15, paddingHorizontal: 18, paddingVertical: 13 }}><Text style={{ color: colors.navy, fontSize: 13, fontWeight: "900" }}>{t("Découvrir les offres", "اكتشف العروض")}</Text></MotionPressable><MotionPressable onPress={() => router.push("/auth/login" as never)} style={{ borderWidth: 1, borderColor: "rgba(255,255,255,0.35)", borderRadius: 15, paddingHorizontal: 18, paddingVertical: 13 }}><Text style={{ color: colors.white, fontSize: 13, fontWeight: "900" }}>{t("Accéder à ZenaPay", "الدخول إلى ZenaPay")}</Text></MotionPressable></View>
          </View>
          <View style={{ flex: 1, minWidth: 280, alignItems: "center", justifyContent: "center", zIndex: 1 }}>
            <View style={{ width: "100%", maxWidth: 430, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: -48 }}>
              <View style={{ transform: [{ rotate: "-7deg" }], zIndex: 1, shadowColor: "#000", shadowOpacity: 0.28, shadowRadius: 20, shadowOffset: { width: 0, height: 13 }, elevation: 7 }}><Image source={require("@/assets/zenapay/card-express.jpeg")} style={{ width: 232, height: 146, borderRadius: 18 }} /></View>
              <View style={{ transform: [{ rotate: "7deg" }], shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 15 }, elevation: 8 }}><Image source={require("@/assets/zenapay/card-standard.jpeg")} style={{ width: 232, height: 146, borderRadius: 18 }} /></View>
            </View>
            <Text style={{ color: "#AAB8D6", fontSize: 11, marginTop: 22 }}>{t("Express · Standard · +235", "إكسبريس · ستاندرد · +235")}</Text>
          </View>
        </View>
      </StaggeredEntrance>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 18 }}>
        {[["shield-checkmark-outline", "Sécurité intégrée", "أمان مدمج", "OTP, PIN et KYC conçus pour protéger vos usages.", "OTP وPIN والتحقق مصممة لحماية استخدامك."], ["phone-portrait-outline", "Recharge Mobile Money", "شحن عبر الهاتف", "Des recharges en francs CFA avec un parcours clair.", "شحن بالفرنك الإفريقي عبر مسار واضح."], ["card-outline", "Deux offres claires", "عرضان واضحان", "Express ou Standard, avec des conditions lisibles.", "إكسبريس أو ستاندرد، بشروط واضحة."]].map(([icon, fr, ar, bodyFr, bodyAr]) => <View key={fr} style={{ flex: 1, minWidth: 210, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 20, padding: 18 }}><Text style={{ color: colors.blue, fontSize: 23 }}>{icon === "shield-checkmark-outline" ? "◈" : icon === "phone-portrait-outline" ? "＋" : "▣"}</Text><Text style={{ color: colors.text, fontSize: 15, fontWeight: "900", marginTop: 10 }}>{t(fr, ar)}</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 7 }}>{t(bodyFr, bodyAr)}</Text></View>)}
      </View>
      <View style={{ alignItems: "center", paddingVertical: 38 }}><Text style={{ color: colors.muted, fontSize: 12 }}>{t("Recharge Mobile Money disponible avec un numéro tchadien +235.", "الشحن عبر الهاتف متاح باستخدام رقم تشادي +235.")}</Text></View>
    </View>
  </PublicShell>;
}
