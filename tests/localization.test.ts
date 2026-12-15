import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { copy, isKycVerified, kycTierLabel, normalizeLanguage, translate } from "../lib/app-preferences";
import { formatCfa, formatNumber, formatShortCfa } from "../lib/tchadpay-data";
import { mapCardPlanRow } from "../server/card-plans";

describe("localisation FR/AR", () => {
  it("limite les badges KYC à unverified et verified dans les deux langues", () => {
    expect(kycTierLabel("unverified", "fr")).toBe("unverified");
    expect(kycTierLabel("unverified", "ar")).toBe("غير موثق");
    expect(kycTierLabel("verified", "fr")).toBe("Verified");
    expect(kycTierLabel("verified", "ar")).toBe("موثق");
    expect(kycTierLabel(undefined, "fr")).toBe("unverified");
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
