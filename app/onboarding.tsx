import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { BrandMark, colors, PrimaryButton, SecondaryButton } from "@/components/tchadpay-ui";
import { ScreenContainer } from "@/components/screen-container";

const slides = [
  { icon: "card-outline" as const, eyebrow: "VOTRE CARTE, VOTRE LIBERTÉ", title: "Payez en ligne depuis le Tchad", body: "Créez une carte virtuelle Visa ou Mastercard et utilisez-la pour vos abonnements internationaux.", color: colors.blue },
  { icon: "phone-portrait-outline" as const, eyebrow: "SIMPLE ET LOCAL", title: "Rechargez avec votre mobile money", body: "Airtel Money ou Moov Money : choisissez votre opérateur et voyez toujours les frais avant de confirmer.", color: colors.orange },
  { icon: "sparkles-outline" as const, eyebrow: "GUIDÉ À CHAQUE ÉTAPE", title: "Ne restez jamais bloqué", body: "Des tutoriels clairs pour Snapchat+, Netflix, Spotify, Canva et vos publicités en ligne.", color: "#7A63E8" },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const finish = () => router.replace("/auth/login");
  return <ScreenContainer containerClassName="bg-[#F6F8FC]"><ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><BrandMark /><Pressable onPress={finish}><Text style={{ color: colors.muted, fontSize: 13, fontWeight: "700" }}>Passer</Text></Pressable></View><View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingBottom: 35 }}><View style={{ width: 190, height: 190, borderRadius: 70, backgroundColor: slide.color, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-6deg" }] }}><View style={{ width: 122, height: 86, borderRadius: 22, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", transform: [{ rotate: "6deg" }] }}><Ionicons name={slide.icon} size={46} color={slide.color} /></View><View style={{ position: "absolute", right: 24, bottom: 23, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.navy }} /></View><Text style={{ color: slide.color, fontSize: 11, fontWeight: "900", letterSpacing: 1.4, marginTop: 42, textAlign: "center" }}>{slide.eyebrow}</Text><Text style={{ color: colors.text, fontSize: 30, lineHeight: 35, fontWeight: "900", textAlign: "center", marginTop: 12, letterSpacing: -0.6 }}>{slide.title}</Text><Text style={{ color: colors.muted, fontSize: 15, lineHeight: 23, textAlign: "center", marginTop: 13, maxWidth: 340 }}>{slide.body}</Text></View><View><View style={{ flexDirection: "row", gap: 7, justifyContent: "center", marginBottom: 19 }}>{slides.map((item, dotIndex) => <View key={item.eyebrow} style={{ width: dotIndex === index ? 25 : 7, height: 7, borderRadius: 5, backgroundColor: dotIndex === index ? slide.color : colors.border }} />)}</View>{index < slides.length - 1 ? <PrimaryButton icon="arrow-forward" onPress={() => setIndex((value) => value + 1)}>Continuer</PrimaryButton> : <PrimaryButton icon="checkmark" onPress={finish}>Créer mon compte</PrimaryButton>}<View style={{ marginTop: 10 }}><SecondaryButton onPress={finish}>J’ai déjà un compte</SecondaryButton></View></View></ScrollView></ScreenContainer>;
}
