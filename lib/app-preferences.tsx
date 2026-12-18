import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Language = "fr" | "ar";
export type Profile = { fullName: string; email: string; phone: string; avatarUri?: string; preferredLocale?: Language };
export type KycTier = "unverified" | "verified";

/** Valeurs techniques et financières : toujours lisibles de gauche à droite, y compris en arabe. */
export const ltrStyle = { writingDirection: "ltr" as const, textAlign: "left" as const };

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
  return language === "fr" ? (verified ? "Vérifié" : "Non vérifié") : (verified ? "تم التحقق" : "غير متحقق منه");
}

export function isKycVerified(tier: KycTier | null | undefined) {
  return tier === "verified";
}

export function formatLocalizedDate(value: string | number | Date, language: Language, withTime = false) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(language === "ar" ? "ar-TD" : "fr-FR", withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }).format(date);
}

export function localizeBackendError(error: unknown, language: Language, fallback: string) {
  const code = error instanceof Error ? error.message : "";
  const messages: Record<string, [string, string]> = {
    PHONE_CHAD_INVALID: ["Saisissez un numéro tchadien valide.", "أدخل رقم هاتف تشادياً صالحاً."],
    PIN_LOGIN_INVALID: ["Le numéro ou le code PIN est incorrect.", "رقم الهاتف أو رمز PIN غير صحيح."],
    PIN_RESET_COOLDOWN: ["Veuillez patienter avant de demander un nouveau code.", "يرجى الانتظار قبل طلب رمز جديد."],
    PIN_RESET_EXPIRED: ["Le code a expiré. Demandez-en un nouveau.", "انتهت صلاحية الرمز. اطلب رمزاً جديداً."],
    PIN_RESET_LOCKED: ["Trop de tentatives. Demandez un nouveau code.", "محاولات كثيرة. اطلب رمزاً جديداً."],
    PIN_CONFIRMATION_MISMATCH: ["Les deux codes PIN ne correspondent pas.", "رمزا PIN غير متطابقين."],
    KYC_REQUIRED: ["Validez votre KYC avant de continuer.", "تحقق من هويتك قبل المتابعة."],
    CURRENT_PIN_REQUIRED: ["Votre ancien code PIN est requis.", "رمز PIN القديم مطلوب."],
  };
  const message = messages[code];
  return message ? (language === "fr" ? message[0] : message[1]) : fallback;
}

export const copy = {
  fr: { home: "Accueil", cards: "Cartes", tutorials: "Tutoriels", history: "Activité", profile: "Profil", language: "Langue", security: "Sécurité", preferences: "Préférences", profileTitle: "Mon profil", profileSubtitle: "Gérez votre compte ZenaPay", notifications: "Notifications", editProfile: "Modifier mon profil", darkMode: "Mode nuit", systemMode: "Suivre le mode de l’appareil" },
  ar: { home: "الرئيسية", cards: "البطاقات", tutorials: "الدروس", history: "النشاط", profile: "الملف الشخصي", language: "اللغة", security: "الأمان", preferences: "التفضيلات", profileTitle: "ملفي الشخصي", profileSubtitle: "إدارة حساب ZenaPay", notifications: "الإشعارات", editProfile: "تعديل ملفي الشخصي", darkMode: "الوضع الليلي", systemMode: "اتباع وضع الجهاز" },
} as const;
