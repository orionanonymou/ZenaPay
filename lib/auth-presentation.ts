import type { Language } from "./app-preferences";

function digits(value: string) {
  return value.replace(/\D/g, "");
}

/** Returns a first name only when the local profile belongs to the entered phone. */
export function getIdentityGreeting(input: { fullName: string; profilePhone: string; enteredPhone: string }) {
  const entered = digits(input.enteredPhone);
  const profilePhone = digits(input.profilePhone);
  if (entered.length !== 8 || !profilePhone.endsWith(entered)) return "";
  return input.fullName.trim().split(/\s+/)[0] ?? "";
}

export function formatIdentityGreeting(firstName: string, language: Language) {
  const name = firstName.trim();
  if (language === "ar") return name ? `مرحباً ${name}` : "مرحباً";
  return name ? `Bonjour ${name}` : "Bonjour";
}

export function getPinLoginErrorMessage(code: string, language: Language) {
  const messages = {
    fr: {
      invalid: "Le numéro ou le PIN est incorrect. Vérifiez vos six chiffres et réessayez.",
      rateLimited: "Trop de tentatives. Patientez quelques minutes avant de réessayer.",
      unavailable: "La connexion sécurisée est temporairement indisponible. Réessayez plus tard.",
      generic: "Impossible de se connecter. Réessayez plus tard.",
    },
    ar: {
      invalid: "الرقم أو رمز PIN غير صحيح. تحقق من الأرقام الستة وحاول مرة أخرى.",
      rateLimited: "محاولات كثيرة. انتظر بضع دقائق قبل المحاولة مجدداً.",
      unavailable: "تسجيل الدخول الآمن غير متاح مؤقتاً. حاول لاحقاً.",
      generic: "تعذر تسجيل الدخول. حاول مرة أخرى لاحقاً.",
    },
  } as const;
  const copy = messages[language];
  if (code === "PIN_LOGIN_INVALID") return copy.invalid;
  if (code === "RATE_LIMITED" || code === "TOO_MANY_REQUESTS") return copy.rateLimited;
  if (code === "DATABASE_UNAVAILABLE") return copy.unavailable;
  return copy.generic;
}
