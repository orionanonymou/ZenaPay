import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { copy, formatLocalizedDate, isKycVerified, kycTierLabel, localizeBackendError, normalizeLanguage, translate } from "../lib/app-preferences";
import { formatCfa, formatNumber, formatShortCfa } from "../lib/tchadpay-data";
import { mapCardPlanRow } from "../server/card-plans";

describe("localisation FR/AR", () => {
  it("limite les badges KYC à unverified et verified dans les deux langues", () => {
    expect(kycTierLabel("unverified", "fr")).toBe("Non vérifié");
    expect(kycTierLabel("unverified", "ar")).toBe("غير متحقق منه");
    expect(kycTierLabel("verified", "fr")).toBe("Vérifié");
    expect(kycTierLabel("verified", "ar")).toBe("تم التحقق");
    expect(kycTierLabel(undefined, "fr")).toBe("Non vérifié");
    expect(isKycVerified("verified")).toBe(true);
    expect(isKycVerified("unverified")).toBe(false);
  });

  it("normalise la locale et applique immédiatement le choix FR/AR", () => {
    expect(normalizeLanguage("ar")).toBe("ar");
    expect(normalizeLanguage("fr")).toBe("fr");
    expect(normalizeLanguage("en")).toBe("fr");
    expect(normalizeLanguage(undefined)).toBe("fr");
    expect(translate("fr", "Cartes", "البطاقات")).toBe("Cartes");
    expect(translate("ar", "Cartes", "البطاقات")).toBe("البطاقات");
  });

  it("conserve des copies distinctes pour les éléments de navigation", () => {
    expect(copy.fr.cards).toBe("Cartes");
    expect(copy.ar.cards).toBe("البطاقات");
    expect(copy.fr.profile).not.toBe(copy.ar.profile);
    expect(copy.fr.language).not.toBe(copy.ar.language);
  });

  it("localise les nombres et les libellés FCFA en arabe sans perdre le format français", () => {
    expect(formatNumber(31500, "fr")).toContain("31");
    expect(formatCfa(31500, "fr")).toContain("FCFA");
    expect(formatCfa(31500, "ar")).toContain("فرنك إفريقي");
    expect(formatShortCfa(25000, "ar")).toContain("فرنك");
    expect(formatCfa(31500, "ar")).not.toContain("FCFA");
  });

  it("formate les dates selon la langue sans imposer fr-FR à l’arabe", () => {
    const value = "2026-12-17T11:26:12.000Z";
    expect(formatLocalizedDate(value, "fr")).toMatch(/2026|17/);
    expect(formatLocalizedDate(value, "ar")).toMatch(/[٠-٩]|2026|١٧/);
  });

  it("remplace les codes d’erreur backend par un texte bilingue sûr", () => {
    const error = new Error("KYC_REQUIRED");
    expect(localizeBackendError(error, "fr", "Erreur")).toBe("Validez votre KYC avant de continuer.");
    expect(localizeBackendError(error, "ar", "Erreur")).toBe("تحقق من هويتك قبل المتابعة.");
    expect(localizeBackendError(new Error("UNKNOWN"), "fr", "Réessayez")).toBe("Réessayez");
  });

  it("limite la migration SQL aux locales autorisées et exige les deux descriptions", () => {
    const migration = readFileSync(
      "supabase/migrations/20261210000100_multilingual_preferences_and_plans.sql",
      "utf8",
    );
    expect(migration).toContain("check (preferred_locale in ('fr', 'ar'))");
    expect(migration).toContain("description_fr text");
    expect(migration).toContain("description_ar text");
    expect(migration).toContain("alter column description_fr set not null");
    expect(migration).toContain("alter column description_ar set not null");
  });

  it("préserve les descriptions bilingues des plans sans données fictives", () => {
    const plan = mapCardPlanRow({
      id: 7,
      product: "Express",
      duration_months: 1,
      issuance_fee_xaf: 800,
      monthly_topup_limit_xaf: 10000000,
      deposit_limit_xaf: 5000000,
      description_fr: "Paiements courants",
      description_ar: "المدفوعات اليومية",
      active: true,
    });
    expect(plan.descriptionFr).toBe("Paiements courants");
    expect(plan.descriptionAr).toBe("المدفوعات اليومية");
    expect(plan.description).toBe(plan.descriptionFr);
  });
});
