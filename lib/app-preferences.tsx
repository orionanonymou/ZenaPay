import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Language = "fr" | "ar";
export type Profile = { fullName: string; email: string; phone: string; avatarUri?: string; preferredLocale?: Language };
export type KycTier = "unverified" | "verified";

export function normalizeLanguage(value: unknown): Language {
  return value === "ar" ? "ar" : "fr";
}

export function translate(language: Language, french: string, arabic: string) {
  return language === "ar" ? arabic : french;
}

const defaultProfile: Profile = { fullName: "Amina Mahamat", email: "amina@example.com", phone: "+235 66 42 18 90" };
const ProfileContext = createContext<{ profile: Profile; updateProfile: (profile: Partial<Profile>) => Promise<void> } | null>(null);
const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => Promise<void>; label: string } | null>(null);

export function AppPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [language, setLanguageState] = useState<Language>("fr");

  useEffect(() => {
    AsyncStorage.multiGet(["tchadpay.profile", "tchadpay.language"]).then(async ([profileEntry, languageEntry]) => {
      if (profileEntry[1]) setProfile({ ...defaultProfile, ...JSON.parse(profileEntry[1]) });
      if (languageEntry[1] === "fr" || languageEntry[1] === "ar") { const locale = normalizeLanguage(languageEntry[1]); setLanguageState(locale); setProfile((current) => ({ ...current, preferredLocale: locale })); }
      else if (languageEntry[1] === "en") { setLanguageState("fr"); setProfile((current) => ({ ...current, preferredLocale: "fr" })); await AsyncStorage.setItem("tchadpay.language", "fr"); }
    });
  }, []);

  const updateProfile = async (patch: Partial<Profile>) => {
    const next = { ...profile, ...patch, phone: profile.phone };
    setProfile(next);
    await AsyncStorage.setItem("tchadpay.profile", JSON.stringify(next));
  };
  const setLanguage = async (next: Language) => {
    setLanguageState(next);
    setProfile((current) => ({ ...current, preferredLocale: next }));
    await AsyncStorage.setItem("tchadpay.language", next);
  };
  const value = useMemo(() => ({ profile, updateProfile }), [profile]);
  const languageValue = useMemo(() => ({ language, setLanguage, label: language === "fr" ? "Français" : "العربية" }), [language]);
  return <ProfileContext.Provider value={value}><LanguageContext.Provider value={languageValue}>{children}</LanguageContext.Provider></ProfileContext.Provider>;
}

export function useProfile() {
  const value = useContext(ProfileContext);
  if (!value) throw new Error("useProfile must be used inside AppPreferencesProvider");
  return value;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside AppPreferencesProvider");
  return value;
}

export function useT() {
  const { language } = useLanguage();
  return (french: string, arabic: string) => translate(language, french, arabic);
}

export function kycTierLabel(tier: KycTier | null | undefined, language: Language) {
  const verified = tier === "verified";
  return language === "fr" ? (verified ? "Verified" : "unverified") : (verified ? "موثق" : "غير موثق");
}

export function isKycVerified(tier: KycTier | null | undefined) {
  return tier === "verified";
}

export const copy = {
  fr: { home: "Accueil", cards: "Cartes", tutorials: "Tutoriels", history: "Activité", profile: "Profil", language: "Langue", security: "Sécurité", preferences: "Préférences", profileTitle: "Mon profil", profileSubtitle: "Gérez votre compte ZenaPay", notifications: "Notifications", editProfile: "Modifier mon profil", darkMode: "Mode nuit", systemMode: "Suivre le mode de l’appareil" },
  ar: { home: "الرئيسية", cards: "البطاقات", tutorials: "الدروس", history: "النشاط", profile: "الملف الشخصي", language: "اللغة", security: "الأمان", preferences: "التفضيلات", profileTitle: "ملفي الشخصي", profileSubtitle: "إدارة حساب ZenaPay", notifications: "الإشعارات", editProfile: "تعديل ملفي الشخصي", darkMode: "الوضع الليلي", systemMode: "اتباع وضع الجهاز" },
} as const;
