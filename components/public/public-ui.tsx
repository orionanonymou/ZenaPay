import { PropsWithChildren, ReactNode } from "react";
import { Text, View, ViewStyle } from "react-native";

import { colors, MotionPressable, StaggeredEntrance } from "@/components/tchadpay-ui";
import { useT } from "@/lib/app-preferences";

export function PublicPage({ children, narrow = false }: PropsWithChildren<{ narrow?: boolean }>) {
  return <View style={{ width: "100%", maxWidth: narrow ? 1120 : 1440, alignSelf: "center", paddingHorizontal: 20 }}>{children}</View>;
}

export function Eyebrow({ children, tone = colors.orange }: { children: ReactNode; tone?: string }) {
  return <Text style={{ color: tone, fontSize: 11, fontWeight: "900", letterSpacing: 1.7 }}>{children}</Text>;
}

export function SectionHeader({ eyebrow, eyebrowAr, title, titleAr, description, descriptionAr, light = false }: { eyebrow: string; eyebrowAr?: string; title: string; titleAr?: string; description: string; descriptionAr?: string; light?: boolean }) {
  const t = useT();
  return <View style={{ maxWidth: 700 }}><Eyebrow tone={light ? colors.orange : colors.blue}>{t(eyebrow, eyebrowAr ?? eyebrow)}</Eyebrow><Text style={{ color: light ? colors.white : colors.text, fontSize: 36, lineHeight: 43, fontWeight: "900", letterSpacing: -1, marginTop: 10 }}>{t(title, titleAr ?? title)}</Text><Text style={{ color: light ? "#B9C5E0" : colors.muted, fontSize: 15, lineHeight: 24, marginTop: 11 }}>{t(description, descriptionAr ?? description)}</Text></View>;
}

export function PublicButton({ children, onPress, outline = false, light = false }: PropsWithChildren<{ onPress?: () => void; outline?: boolean; light?: boolean }>) {
  return <MotionPressable onPress={onPress} style={{ minHeight: 48, borderRadius: 15, paddingHorizontal: 18, paddingVertical: 13, backgroundColor: outline ? "transparent" : colors.orange, borderWidth: outline ? 1 : 0, borderColor: light ? "rgba(255,255,255,0.35)" : colors.border }}><Text style={{ color: outline ? (light ? colors.white : colors.blue) : colors.navy, fontSize: 13, fontWeight: "900", textAlign: "center" }}>{children}</Text></MotionPressable>;
}

export function GlassCard({ children, dark = false, style }: PropsWithChildren<{ dark?: boolean; style?: ViewStyle }>) {
  return <View style={[{ borderRadius: 26, padding: 24, backgroundColor: dark ? colors.navy : "rgba(255,255,255,0.82)", borderWidth: 1, borderColor: dark ? "rgba(255,255,255,0.12)" : colors.border, overflow: "hidden" }, style]}>{children}</View>;
}

export function OrbitalBackdrop({ dark = true }: { dark?: boolean }) {
  return <View pointerEvents="none" style={{ position: "absolute", inset: 0, overflow: "hidden" }}><View style={{ position: "absolute", width: 540, height: 540, borderRadius: 270, right: -190, top: -190, borderWidth: 1, borderColor: dark ? "rgba(76,196,235,0.25)" : "rgba(23,55,99,0.08)" }} /><View style={{ position: "absolute", width: 390, height: 390, borderRadius: 195, right: -100, top: -100, borderWidth: 1, borderColor: dark ? "rgba(244,163,64,0.25)" : "rgba(244,163,64,0.18)" }} /><View style={{ position: "absolute", width: "80%", height: 1, right: 0, top: "44%", backgroundColor: dark ? "rgba(76,196,235,0.18)" : "rgba(23,55,99,0.08)", transform: [{ rotate: "-12deg" }] }} /></View>;
}

export function Reveal({ children, delay = 0, style }: PropsWithChildren<{ delay?: number; style?: ViewStyle }>) {
  return <StaggeredEntrance delay={delay} distance={18} style={style}>{children}</StaggeredEntrance>;
}

export function NumberBadge({ children, tone = colors.orange }: PropsWithChildren<{ tone?: string }>) {
  return <View style={{ width: 38, height: 38, borderRadius: 14, backgroundColor: `${tone}18`, alignItems: "center", justifyContent: "center" }}><Text style={{ color: tone, fontSize: 12, fontWeight: "900" }}>{children}</Text></View>;
}
