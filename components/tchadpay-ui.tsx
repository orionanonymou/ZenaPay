import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { PropsWithChildren, ReactNode } from "react";
import { Image, ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { VirtualCard } from "@/lib/tchadpay-data";
import { formatCfa } from "@/lib/tchadpay-data";
import { colors } from "@/lib/tchadpay-theme";
import { useT } from "@/lib/app-preferences";

export { colors } from "@/lib/tchadpay-theme";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.brandRow}>
      <Image source={require("@/assets/zenapay/logo-mark.jpeg")} style={styles.logoImage} />
      {!compact && <Text style={styles.brandName}>ZenaPay</Text>}
    </View>
  );
}

export function AppHeader({ title, subtitle, back = false, right, onBack }: { title: string; subtitle?: string; back?: boolean; right?: ReactNode; onBack?: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 6 }]}>
      <View style={styles.headerLeft}>
        {back ? (
          <Pressable onPress={onBack ?? (() => router.back())} style={styles.backButton} accessibilityLabel="Retour">
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </Pressable>
        ) : <BrandMark compact />}
        <View>
          <Text style={styles.headerTitle}>{title}</Text>
          {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      {right}
    </View>
  );
}

export function IconButton({ icon, onPress, badge }: { icon: keyof typeof Ionicons.glyphMap; onPress?: () => void; badge?: boolean }) {
  return (
    <Pressable onPress={onPress} style={styles.iconButton} accessibilityRole="button">
      <Ionicons name={icon} size={20} color={colors.text} />
      {badge && <View style={styles.notificationDot} />}
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Pressable onPress={onAction}><Text style={styles.sectionAction}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function PrimaryButton({ children, onPress, icon, disabled = false }: PropsWithChildren<{ onPress?: () => void; icon?: keyof typeof Ionicons.glyphMap; disabled?: boolean }>) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.primaryButton, disabled && styles.disabledButton, pressed && styles.pressed]}>
      {icon ? <Ionicons name={icon} size={19} color={colors.white} /> : null}
      <Text style={styles.primaryButtonText}>{children}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ children, onPress, icon }: PropsWithChildren<{ onPress?: () => void; icon?: keyof typeof Ionicons.glyphMap }>) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      {icon ? <Ionicons name={icon} size={18} color={colors.blue} /> : null}
      <Text style={styles.secondaryButtonText}>{children}</Text>
    </Pressable>
  );
}

export function BalanceCard({ balance, card, onPress }: { balance: number; card: VirtualCard; onPress?: () => void }) {
  const t = useT();
  const statusLabel = card.status === "active" ? t("Active", "نشطة") : t("Gelée", "مجمدة");
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.balanceCard, pressed && styles.cardPressed]}>
      <View style={styles.balanceTopRow}>
        <View>
          <Text style={styles.balanceLabel}>{t("Solde disponible", "الرصيد المتاح")}</Text>
          <Text style={styles.balanceValue}>{formatCfa(balance)}</Text>
        </View>
        <View style={styles.balanceChip}><Ionicons name="shield-checkmark" size={13} color={colors.orange} /><Text style={styles.balanceChipText}>{t("Sécurisé", "آمن")}</Text></View>
      </View>
      <View style={styles.cardDivider} />
      <View style={styles.cardBottomRow}>
        <View><Text style={styles.cardMiniLabel}>Carte {card.type}</Text><Text style={styles.cardNumber}>•••• {card.last4}</Text></View>
        <View style={styles.cardStatus}><View style={[styles.statusDot, { backgroundColor: card.status === "active" ? colors.orange : colors.red }]} /><Text style={styles.cardMiniLabel}>{statusLabel}</Text></View>
      </View>
      <View style={styles.cardPatternOne} /><View style={styles.cardPatternTwo} />
    </Pressable>
  );
}

export function CardPreview({ card, onPress, onReveal, sensitiveVisible = false }: { card: VirtualCard; onPress?: () => void; onReveal?: () => void; sensitiveVisible?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.previewCard, card.status === "frozen" && styles.previewFrozen, pressed && styles.cardPressed]}>
      <ImageBackground source={card.type === "Express" ? require("@/assets/zenapay/card-express.jpeg") : require("@/assets/zenapay/card-standard.jpeg")} resizeMode="cover" style={styles.referenceCardArt} imageStyle={styles.referenceCardImage}><View style={styles.referenceCardWash} /></ImageBackground>
      <View style={styles.previewHeader}><View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}><Image source={require("@/assets/zenapay/logo-mark.jpeg")} style={styles.cardLogo} /><View><Text style={styles.previewBank}>ZenaPay</Text><Text style={styles.previewTagline}>SIMPLE. SÉCURISÉ. SANS FRONTIÈRES.</Text></View></View><Text style={styles.previewVisa}>VISA</Text></View>
      <Text style={styles.previewHolder}>{card.holder}</Text>
      <View style={styles.previewNumberRow}><Text style={styles.previewNumber}>{sensitiveVisible ? `0000-0000-0000-${card.last4}` : `••••-••••-••••-${card.last4}`}</Text><Pressable onPress={(event) => { event.stopPropagation(); onReveal?.(); }} hitSlop={10} accessibilityLabel="Afficher les informations sensibles"><Ionicons name={sensitiveVisible ? "eye-off-outline" : "eye-outline"} size={27} color={colors.blue} /></Pressable></View>
      <View style={styles.previewBottom}><View><Text style={styles.previewLabel}>EXPIRE LE</Text><Text style={styles.previewMeta}>{sensitiveVisible ? card.expiry : card.expiry}</Text></View><View><Text style={styles.previewLabel}>CVV</Text><Text style={styles.previewMeta}>{sensitiveVisible ? "328" : "XXX"}</Text></View><View style={styles.previewStatus}><View style={[styles.statusDot, { backgroundColor: card.status === "active" ? colors.green : colors.red }]} /><Text style={styles.previewMeta}>{card.status === "active" ? "Active" : "Gelée"}</Text></View></View>
      {card.status === "frozen" ? <View style={styles.frozenOverlay}><Ionicons name="snow" size={18} color={colors.blue} /><Text style={styles.frozenText}>Carte gelée</Text></View> : null}
    </Pressable>
  );
}

export function Pill({ children, tone = "blue" }: PropsWithChildren<{ tone?: "blue" | "green" | "orange" | "red" | "gray" }>) {
  const toneStyles = { blue: [colors.blueSoft, colors.blue], green: [colors.greenSoft, colors.green], orange: [colors.orangeSoft, "#A76606"], red: [colors.redSoft, colors.red], gray: ["#F0F2F6", colors.muted] } as const;
  const [backgroundColor, color] = toneStyles[tone];
  return <View style={[styles.pill, { backgroundColor }]}><Text style={[styles.pillText, { color }]}>{children}</Text></View>;
}

export function ActionTile({ icon, label, tint, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; tint: "blue" | "orange"; onPress?: () => void }) {
  const color = tint === "orange" ? colors.orange : colors.blue;
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.actionTile, pressed && styles.pressed]}><View style={[styles.actionIcon, { backgroundColor: tint === "orange" ? colors.orangeSoft : colors.blueSoft }]}><Ionicons name={icon} size={20} color={color} /></View><Text style={styles.actionLabel}>{label}</Text></Pressable>;
}

export function InfoRow({ icon, label, value, onPress, danger = false, last = false }: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: string; onPress?: () => void; danger?: boolean; last?: boolean }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.infoRow, last && { borderBottomWidth: 0 }, pressed && styles.pressed]}><View style={[styles.infoIcon, { backgroundColor: danger ? colors.redSoft : colors.blueSoft }]}><Ionicons name={icon} size={18} color={danger ? colors.red : colors.blue} /></View><View style={styles.infoBody}><Text style={[styles.infoLabel, danger && { color: colors.red }]}>{label}</Text>{value ? <Text style={styles.infoValue}>{value}</Text> : null}</View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Pressable>;
}

export const styles = StyleSheet.create({
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  logoMark: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" },
  logoImage: { width: 32, height: 32, borderRadius: 11 },
  logoDots: { width: 17, height: 17, flexDirection: "row", flexWrap: "wrap", gap: 3 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  brandName: { color: colors.navy, fontSize: 20, fontWeight: "800", letterSpacing: -0.5 },
  header: { paddingHorizontal: 20, paddingBottom: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.bg },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerTitle: { color: colors.text, fontSize: 22, fontWeight: "800", letterSpacing: -0.4 },
  headerSubtitle: { color: colors.muted, fontSize: 12, marginTop: 2 },
  backButton: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border },
  iconButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border },
  notificationDot: { position: "absolute", top: 8, right: 9, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.orange, borderWidth: 1.5, borderColor: colors.white },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: "800" },
  sectionAction: { color: colors.blue, fontSize: 13, fontWeight: "700" },
  primaryButton: { height: 52, borderRadius: 17, backgroundColor: colors.blue, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, paddingHorizontal: 20 },
  primaryButtonText: { color: colors.white, fontSize: 15, fontWeight: "800" },
  secondaryButton: { height: 52, borderRadius: 17, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, paddingHorizontal: 20 },
  secondaryButtonText: { color: colors.blue, fontSize: 15, fontWeight: "800" },
  disabledButton: { opacity: 0.45 },
  pressed: { opacity: 0.78 },
  balanceCard: { overflow: "hidden", backgroundColor: colors.navy, minHeight: 190, borderRadius: 25, padding: 22, position: "relative" },
  cardPressed: { transform: [{ scale: 0.99 }], opacity: 0.95 },
  balanceTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  balanceLabel: { color: "#BFC9E4", fontSize: 12, fontWeight: "600" },
  balanceValue: { color: colors.white, fontSize: 29, lineHeight: 36, fontWeight: "800", marginTop: 5, letterSpacing: -0.8 },
  balanceChip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 100, backgroundColor: "rgba(255,255,255,0.10)", flexDirection: "row", alignItems: "center", gap: 5 },
  balanceChipText: { color: colors.white, fontSize: 10, fontWeight: "700" },
  cardDivider: { borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.14)", marginTop: 23, marginBottom: 17 },
  cardBottomRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  cardMiniLabel: { color: "#BFC9E4", fontSize: 11, fontWeight: "600" },
  cardNumber: { color: colors.white, fontSize: 16, fontWeight: "800", marginTop: 3, letterSpacing: 1 },
  cardStatus: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  cardPatternOne: { position: "absolute", width: 145, height: 145, borderRadius: 100, borderWidth: 1, borderColor: "rgba(244,163,64,0.28)", right: -45, top: -50 },
  cardPatternTwo: { position: "absolute", width: 100, height: 100, borderRadius: 100, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", right: 10, top: -14 },
  previewCard: { minHeight: 212, borderRadius: 24, padding: 20, backgroundColor: "#EEF0F2", borderWidth: 1, borderColor: "#D7DCE2", position: "relative", overflow: "hidden" },
  referenceCardArt: { ...StyleSheet.absoluteFill, opacity: 0.28 },
  referenceCardImage: { borderRadius: 24 },
  referenceCardWash: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(255,255,255,0.72)" },
  cardLogo: { width: 25, height: 25, borderRadius: 8 },
  previewFrozen: { backgroundColor: "#E2E5E8" },
  previewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  previewBank: { color: colors.blue, fontSize: 18, fontWeight: "900", letterSpacing: 1.1 },
  previewTagline: { color: "#71809B", fontSize: 7, fontWeight: "800", letterSpacing: 0.7, marginTop: 2 },
  previewVisa: { color: colors.blue, fontSize: 30, fontWeight: "900", fontStyle: "italic", letterSpacing: -1 },
  previewNumberRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 25 },
  previewNumber: { color: colors.blue, fontSize: 20, fontWeight: "800", letterSpacing: 1.2 },
  previewBottom: { flexDirection: "row", alignItems: "flex-end", gap: 25, marginTop: 25 },
  previewLabel: { color: "#7E8DAA", fontSize: 8, fontWeight: "800", letterSpacing: 0.8 },
  previewHolder: { color: colors.blue, fontSize: 16, fontWeight: "700", marginTop: 9, letterSpacing: 0.5 },
  previewMeta: { color: "#7E8DAA", fontSize: 13, fontWeight: "800", marginTop: 5 },
  previewStatus: { marginLeft: "auto", flexDirection: "row", alignItems: "center", gap: 5 },
  frozenOverlay: { position: "absolute", right: 17, bottom: 17, flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(0,0,0,0.22)", paddingHorizontal: 9, paddingVertical: 6, borderRadius: 100 },
  frozenText: { color: colors.white, fontSize: 10, fontWeight: "700" },
  pill: { alignSelf: "flex-start", paddingHorizontal: 9, paddingVertical: 5, borderRadius: 100 },
  pillText: { fontSize: 10, fontWeight: "800" },
  actionTile: { flex: 1, minHeight: 88, padding: 13, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, justifyContent: "space-between" },
  actionIcon: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionLabel: { color: colors.text, fontSize: 12, fontWeight: "800", marginTop: 8 },
  infoRow: { minHeight: 70, paddingVertical: 11, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  infoBody: { flex: 1 },
  infoLabel: { color: colors.text, fontSize: 14, fontWeight: "700" },
  infoValue: { color: colors.muted, fontSize: 12, marginTop: 3 },
});
