import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { copy, useLanguage } from "@/lib/app-preferences";

export default function TabLayout() {
  const colors = useColors();
  const { language } = useLanguage();
  const labels = copy[language];
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 58 + bottomPadding;
  return <Tabs screenOptions={{ tabBarActiveTintColor: colors.tint, headerShown: false, tabBarButton: HapticTab, tabBarStyle: { paddingTop: 8, paddingBottom: bottomPadding, height: tabBarHeight, backgroundColor: "#FFFFFF", borderTopColor: "#E4E8F0", borderTopWidth: 0.5 }, tabBarLabelStyle: { fontSize: 10, fontWeight: "700" } }}>
    <Tabs.Screen name="index" options={{ title: labels.home, tabBarIcon: ({ color }) => <IconSymbol size={23} name="house.fill" color={color} /> }} />
    <Tabs.Screen name="cards" options={{ title: labels.cards, tabBarIcon: ({ color }) => <IconSymbol size={23} name="creditcard.fill" color={color} /> }} />
    <Tabs.Screen name="tutorials" options={{ title: labels.tutorials, tabBarIcon: ({ color }) => <IconSymbol size={23} name="book.fill" color={color} /> }} />
    <Tabs.Screen name="history" options={{ title: labels.history, tabBarIcon: ({ color }) => <IconSymbol size={23} name="chart.bar.fill" color={color} /> }} />
    <Tabs.Screen name="profile" options={{ title: labels.profile, tabBarIcon: ({ color }) => <IconSymbol size={23} name="person.fill" color={color} /> }} />
  </Tabs>;
}
