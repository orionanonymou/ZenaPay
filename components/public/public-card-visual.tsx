import { Text, View } from "react-native";

import { colors } from "@/components/tchadpay-ui";
import { useT } from "@/lib/app-preferences";

export function PublicCardVisual({
  type,
  compact = false,
  front = true,
}: {
  type: "Express" | "Standard";
  compact?: boolean;
  front?: boolean;
}) {
  const t = useT();
  const express = type === "Express";
  const width = compact ? 220 : 300;
  const height = compact ? 140 : 190;
  return (
    <View
      style={{
        width,
        height,
        borderRadius: 22,
        padding: compact ? 14 : 18,
        overflow: "hidden",
        backgroundColor: express ? "#09283B" : "#1B1030",
        shadowColor: "#000",
        shadowOpacity: 0.34,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 18 },
        elevation: 10,
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: width * 0.9,
          height: width * 0.9,
          borderRadius: width,
          right: -width * 0.44,
          top: -width * 0.55,
          borderWidth: 1,
          borderColor: express
            ? "rgba(45,212,240,0.34)"
            : "rgba(217,169,59,0.4)",
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: width * 0.75,
          height: 1,
          right: -20,
          top: height * 0.52,
          backgroundColor: express
            ? "rgba(45,212,240,0.5)"
            : "rgba(217,169,59,0.55)",
          transform: [{ rotate: "-22deg" }],
        }}
      />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View>
          <Text
            style={{
              color: colors.white,
              fontSize: compact ? 13 : 16,
              fontWeight: "600",
              letterSpacing: 0.5,
            }}
          >
            ZenaPay
          </Text>
          <Text
            style={{
              color: express ? "#9CEBFA" : "#E5C86E",
              fontSize: 6,
              fontWeight: "500",
              letterSpacing: 0.7,
            }}
          >
            {t("SIMPLE · SÉCURISÉ", "بسيط · آمن")}
          </Text>
        </View>
        <Text
          style={{
            color: express ? "#9CEBFA" : "#E5C86E",
            fontSize: compact ? 9 : 11,
            fontWeight: "500",
          }}
        >
          {t(type, express ? "إكسبريس" : "ستاندرد")}
        </Text>
      </View>
      <View
        style={{
          width: compact ? 32 : 42,
          height: compact ? 23 : 30,
          borderRadius: 6,
          backgroundColor: "#D7B471",
          marginTop: compact ? 17 : 26,
          borderWidth: 1,
          borderColor: "#B68F4A",
          justifyContent: "center",
          gap: 4,
          paddingHorizontal: 5,
        }}
      >
        <View style={{ height: 1, backgroundColor: "#B68F4A" }} />
        <View style={{ height: 1, backgroundColor: "#B68F4A" }} />
        <View style={{ height: 1, backgroundColor: "#B68F4A" }} />
      </View>
      {front ? (
        <>
          <Text
            style={{
              color: colors.white,
              fontSize: compact ? 11 : 14,
              fontWeight: "500",
              letterSpacing: 1,
              marginTop: compact ? 10 : 15,
            }}
          >
            {t("NOM PRÉNOM", "الاسم الكامل")}
          </Text>
          <Text
            style={{
              color: express ? "#9CEBFA" : "#E5C86E",
              fontSize: compact ? 11 : 14,
              fontWeight: "500",
              letterSpacing: 1.2,
              marginTop: compact ? 7 : 11,
            }}
          >
            •••• •••• •••• ••••
          </Text>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: compact ? 7 : 12,
            }}
          >
            <Text style={{ color: "#BFC9E4", fontSize: 7, fontWeight: "500" }}>
              {t(
                express ? "1 MOIS" : "3 MOIS",
                express ? "شهر واحد" : "3 أشهر",
              )}
            </Text>
            <Text style={{ color: "#BFC9E4", fontSize: 7, fontWeight: "500" }}>
              {t("RÉSEAU À CONFIRMER", "الشبكة قيد التأكيد")}
            </Text>
          </View>
        </>
      ) : (
        <View
          style={{
            marginTop: compact ? 14 : 24,
            height: compact ? 19 : 26,
            backgroundColor: "rgba(255,255,255,0.12)",
            borderRadius: 4,
          }}
        />
      )}
    </View>
  );
}
