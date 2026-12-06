import { createContext, useContext, useEffect, useMemo } from "react";
import { View } from "react-native";
import { colorScheme as nativewindColorScheme, vars } from "nativewind";

import { SchemeColors, type ColorScheme } from "@/constants/theme";
import { setTchadPayScheme } from "@/lib/tchadpay-theme";

type ThemeContextValue = {
  colorScheme: "light";
  setColorScheme: (scheme: ColorScheme) => void;
  themeMode: "light";
  setThemeMode: (mode: "light") => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** TchadPay utilise volontairement une interface claire et stable sur toutes les plateformes. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    nativewindColorScheme.set("light");
    setTchadPayScheme("light");
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = "light";
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({
    colorScheme: "light",
    themeMode: "light",
    setColorScheme: () => undefined,
    setThemeMode: () => undefined,
  }), []);
  const themeVariables = useMemo(() => vars({
    "color-primary": SchemeColors.light.primary,
    "color-background": SchemeColors.light.background,
    "color-surface": SchemeColors.light.surface,
    "color-foreground": SchemeColors.light.foreground,
    "color-muted": SchemeColors.light.muted,
    "color-border": SchemeColors.light.border,
    "color-success": SchemeColors.light.success,
    "color-warning": SchemeColors.light.warning,
    "color-error": SchemeColors.light.error,
  }), []);

  return <ThemeContext.Provider value={value}><View style={[{ flex: 1 }, themeVariables]}>{children}</View></ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useThemeContext must be used within ThemeProvider");
  return ctx;
}
