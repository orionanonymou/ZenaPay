import { Platform, type ColorValue } from "react-native";
import { Tabs } from "expo-router";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: Platform.OS === "web" ? { display: "none" } : {
          position: "absolute",
          left: 14,
          right: 14,
          bottom: 8,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          borderRadius: 26,
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderWidth: 1,
          shadowColor: colors.tint,
          shadowOpacity: 0.12,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 7 },
          elevation: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
        tabBarItemStyle: { borderRadius: 18 },
        }}
    >
      <Tabs.Screen name="index" options={{ href: Platform.OS === "web" ? "/app" : undefined, title: labels.home, tabBarIcon: ({ color, focused }) => <TabIcon name="house.fill" color={color} focused={focused} tint={colors.tint} /> }} />
      <Tabs.Screen name="cards" options={{ title: labels.cards, tabBarIcon: ({ color, focused }) => <TabIcon name="creditcard.fill" color={color} focused={focused} tint={colors.tint} /> }} />
      <Tabs.Screen name="tutorials" options={{ title: labels.tutorials, tabBarIcon: ({ color, focused }) => <TabIcon name="book.fill" color={color} focused={focused} tint={colors.tint} /> }} />
      <Tabs.Screen name="history" options={{ title: labels.history, tabBarIcon: ({ color, focused }) => <TabIcon name="chart.bar.fill" color={color} focused={focused} tint={colors.tint} /> }} />
      <Tabs.Screen name="profile" options={{ title: labels.profile, tabBarIcon: ({ color, focused }) => <TabIcon name="person.fill" color={color} focused={focused} tint={colors.tint} /> }} />
    </Tabs>
  );
}

function TabIcon({ name, color, focused, tint }: { name: "house.fill" | "creditcard.fill" | "book.fill" | "chart.bar.fill" | "person.fill"; color: ColorValue; focused: boolean; tint: ColorValue }) {
  const progress = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    progress.value = withSpring(focused ? 1 : 0, { damping: 17, stiffness: 260, mass: 0.55 });
  }, [focused, progress]);
  const markerStyle = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ scaleX: 0.65 + progress.value * 0.35 }] }));
  return <Animated.View style={{ alignItems: "center", justifyContent: "center", minWidth: 36 }}><Animated.View style={[{ position: "absolute", bottom: -5, width: 18, height: 3, borderRadius: 3, backgroundColor: tint }, markerStyle]} /><IconSymbol size={23} name={name} color={color} /></Animated.View>;
}
