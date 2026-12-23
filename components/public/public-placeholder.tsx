import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { colors, MotionPressable } from "@/components/tchadpay-ui";
import { useT } from "@/lib/app-preferences";
import { PublicShell } from "@/components/public/public-shell";

export function PublicPlaceholder({
  title,
  arabicTitle,
  description,
  arabicDescription,
}: {
  title: string;
  arabicTitle: string;
  description: string;
  arabicDescription: string;
}) {
  const router = useRouter();
  const t = useT();
  return (
    <PublicShell>
      <View
        style={{
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
          paddingHorizontal: 24,
          paddingTop: 72,
          paddingBottom: 110,
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 25,
            backgroundColor: colors.orangeSoft,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{ color: colors.orange, fontSize: 30, fontWeight: "600" }}
          >
            Z
          </Text>
        </View>
        <Text
          style={{
            color: colors.text,
            fontSize: 32,
            lineHeight: 40,
            fontWeight: "600",
            textAlign: "center",
            marginTop: 22,
          }}
        >
          {t(title, arabicTitle)}
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: 15,
            lineHeight: 24,
            textAlign: "center",
            maxWidth: 560,
            marginTop: 12,
          }}
        >
          {t(description, arabicDescription)}
        </Text>
        <MotionPressable
          onPress={() => router.push("/" as never)}
          style={{
            backgroundColor: colors.navy,
            borderRadius: 15,
            paddingHorizontal: 19,
            paddingVertical: 13,
            marginTop: 25,
          }}
        >
          <Text
            style={{ color: colors.white, fontSize: 13, fontWeight: "600" }}
          >
            {t("Retour à l’accueil", "العودة إلى الرئيسية")}
          </Text>
        </MotionPressable>
      </View>
    </PublicShell>
  );
}
