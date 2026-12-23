import { PropsWithChildren, ReactNode } from "react";
import { Text, View, ViewStyle } from "react-native";

import {
  colors,
  MotionPressable,
  StaggeredEntrance,
} from "@/components/tchadpay-ui";
import { useT } from "@/lib/app-preferences";

const font = "Inter, Arial, sans-serif";

export function PublicPage({
  children,
  narrow = false,
}: PropsWithChildren<{ narrow?: boolean }>) {
  return (
    <View
      style={{
        width: "100%",
        maxWidth: narrow ? 1120 : 1520,
        alignSelf: "center",
        paddingHorizontal: 20,
      }}
    >
      {children}
    </View>
  );
}

export function Eyebrow({
  children,
  tone = colors.orange,
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <Text
      style={{
        color: tone,
        fontFamily: font,
        fontSize: 11,
        fontWeight: "500",
        letterSpacing: 1.8,
      }}
    >
      {children}
    </Text>
  );
}

export function SectionHeader({
  eyebrow,
  eyebrowAr,
  title,
  titleAr,
  description,
  descriptionAr,
  light = false,
}: {
  eyebrow: string;
  eyebrowAr?: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  light?: boolean;
}) {
  const t = useT();
  return (
    <View style={{ maxWidth: 720 }}>
      <Eyebrow tone={light ? colors.orange : colors.blue}>
        {t(eyebrow, eyebrowAr ?? eyebrow)}
      </Eyebrow>
      <Text
        style={{
          color: light ? colors.white : colors.text,
          fontFamily: font,
          fontSize: 38,
          lineHeight: 46,
          fontWeight: "600",
          letterSpacing: -1.1,
          marginTop: 10,
        }}
      >
        {t(title, titleAr ?? title)}
      </Text>
      <Text
        style={{
          color: light ? "#B9C5E0" : colors.muted,
          fontFamily: font,
          fontSize: 15,
          lineHeight: 24,
          fontWeight: "400",
          marginTop: 11,
        }}
      >
        {t(description, descriptionAr ?? description)}
      </Text>
    </View>
  );
}

export function PublicButton({
  children,
  onPress,
  outline = false,
  light = false,
}: PropsWithChildren<{
  onPress?: () => void;
  outline?: boolean;
  light?: boolean;
}>) {
  return (
    <MotionPressable
      onPress={onPress}
      accessibilityRole="button"
      style={{
        minHeight: 50,
        borderRadius: 15,
        paddingHorizontal: 20,
        paddingVertical: 14,
        backgroundColor: outline ? "transparent" : colors.orange,
        borderWidth: outline ? 1 : 0,
        borderColor: light ? "rgba(255,255,255,0.38)" : colors.border,
      }}
    >
      <Text
        style={{
          color: outline ? (light ? colors.white : colors.blue) : colors.navy,
          fontFamily: font,
          fontSize: 13,
          fontWeight: "500",
          textAlign: "center",
        }}
      >
        {children}
      </Text>
    </MotionPressable>
  );
}

export function GlassCard({
  children,
  dark = false,
  style,
}: PropsWithChildren<{ dark?: boolean; style?: ViewStyle }>) {
  return (
    <View
      style={[
        {
          borderRadius: 24,
          padding: 24,
          backgroundColor: dark ? colors.navy : "rgba(255,255,255,0.9)",
          borderWidth: 1,
          borderColor: dark ? "rgba(255,255,255,0.12)" : colors.border,
          overflow: "hidden",
          shadowColor: dark ? "#061027" : "#6C7892",
          shadowOpacity: dark ? 0.2 : 0.05,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function OrbitalBackdrop({ dark = true }: { dark?: boolean }) {
  const line = dark ? "rgba(76,196,235,0.18)" : "rgba(23,55,99,0.08)";
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", inset: 0, overflow: "hidden" }}
    >
      <View
        style={{
          position: "absolute",
          width: 620,
          height: 620,
          borderRadius: 310,
          right: -220,
          top: -210,
          borderWidth: 1,
          borderColor: dark ? "rgba(76,196,235,0.22)" : line,
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 440,
          height: 440,
          borderRadius: 220,
          right: -120,
          top: -110,
          borderWidth: 1,
          borderColor: dark ? "rgba(244,163,64,0.28)" : "rgba(244,163,64,0.18)",
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 280,
          height: 280,
          borderRadius: 140,
          right: 58,
          top: 30,
          backgroundColor: dark
            ? "rgba(18,92,144,0.16)"
            : "rgba(23,55,99,0.03)",
        }}
      />
      <View
        style={{
          position: "absolute",
          width: "82%",
          height: 1,
          right: 0,
          top: "45%",
          backgroundColor: line,
          transform: [{ rotate: "-12deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: "65%",
          height: 1,
          right: -20,
          top: "61%",
          backgroundColor: dark
            ? "rgba(244,163,64,0.16)"
            : "rgba(244,163,64,0.1)",
          transform: [{ rotate: "-20deg" }],
        }}
      />
    </View>
  );
}

export function Reveal({
  children,
  delay = 0,
  style,
}: PropsWithChildren<{ delay?: number; style?: ViewStyle }>) {
  return (
    <StaggeredEntrance delay={delay} distance={18} style={style}>
      {children}
    </StaggeredEntrance>
  );
}

export function NumberBadge({
  children,
  tone = colors.orange,
}: PropsWithChildren<{ tone?: string }>) {
  return (
    <View
      style={{
        width: 38,
        height: 38,
        borderRadius: 14,
        backgroundColor: `${tone}18`,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          color: tone,
          fontFamily: font,
          fontSize: 12,
          fontWeight: "500",
        }}
      >
        {children}
      </Text>
    </View>
  );
}
