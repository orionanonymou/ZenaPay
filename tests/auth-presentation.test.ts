import { describe, expect, it } from "vitest";

import { formatIdentityGreeting, getIdentityGreeting, getPinLoginErrorMessage } from "../lib/auth-presentation";

describe("présentation de la confirmation d’identité", () => {
  it("retourne le prénom lorsque le profil local correspond au numéro saisi", () => {
    expect(getIdentityGreeting({ fullName: "Ismael Issa Doutoum", profilePhone: "+235 66 42 18 90", enteredPhone: "66421890" })).toBe("Ismael");
  });

  it("gère les espaces et le préfixe +235 lors de la correspondance", () => {
    expect(getIdentityGreeting({ fullName: "  Amina   Mahamat ", profilePhone: "+23566421890", enteredPhone: "66 42 18 90" })).toBe("Amina");
  });

  it("ne retourne aucun prénom lorsque le numéro ne correspond pas", () => {
    expect(getIdentityGreeting({ fullName: "Ismael Issa Doutoum", profilePhone: "+235 66 42 18 90", enteredPhone: "67770000" })).toBe("");
  });

  it("ne retourne aucun prénom lorsque le nom ou le numéro est incomplet", () => {
    expect(getIdentityGreeting({ fullName: "   ", profilePhone: "+23566421890", enteredPhone: "66421890" })).toBe("");
    expect(getIdentityGreeting({ fullName: "Amina Mahamat", profilePhone: "+23566421890", enteredPhone: "" })).toBe("");
  });

  it("formate la salutation avec ou sans prénom dans les deux langues", () => {
    expect(formatIdentityGreeting("Ismael", "fr")).toBe("Bonjour Ismael");
    expect(formatIdentityGreeting("", "fr")).toBe("Bonjour");
    expect(formatIdentityGreeting("إسماعيل", "ar")).toBe("مرحباً إسماعيل");
    expect(formatIdentityGreeting("", "ar")).toBe("مرحباً");
  });
});

describe("erreurs de connexion PIN", () => {
  it("explique un PIN incorrect en français et en arabe", () => {
    expect(getPinLoginErrorMessage("PIN_LOGIN_INVALID", "fr")).toContain("six chiffres");
    expect(getPinLoginErrorMessage("PIN_LOGIN_INVALID", "ar")).toContain("الستة");
  });

  it("explique le verrouillage par limitation de tentatives", () => {
    expect(getPinLoginErrorMessage("RATE_LIMITED", "fr")).toContain("Trop de tentatives");
    expect(getPinLoginErrorMessage("TOO_MANY_REQUESTS", "ar")).toContain("محاولات كثيرة");
  });

  it("ne révèle pas les détails de la base de données ou une erreur inconnue", () => {
    expect(getPinLoginErrorMessage("DATABASE_UNAVAILABLE", "fr")).toContain("temporairement indisponible");
    expect(getPinLoginErrorMessage("UNEXPECTED_INTERNAL_ERROR", "fr")).toBe("Impossible de se connecter. Réessayez plus tard.");
  });
});
