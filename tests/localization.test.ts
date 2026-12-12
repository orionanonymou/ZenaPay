import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { copy, isKycVerified, kycTierLabel } from "../lib/app-preferences";

describe("localisation FR/AR", () => {
  it("expose les trois badges KYC dans les deux langues", () => {
    expect(kycTierLabel("unverified", "fr")).toBe("unverified");
    expect(kycTierLabel("unverified", "ar")).toBe("غير موثق");
    expect(kycTierLabel("standard", "fr")).toBe("Verified");
    expect(kycTierLabel("standard", "ar")).toBe("موثق");
    expect(kycTierLabel("advanced", "fr")).toBe("Verified");
    expect(kycTierLabel("advanced", "ar")).toBe("موثق");
    expect(kycTierLabel(undefined, "fr")).toBe("unverified");
    expect(isKycVerified("standard")).toBe(true);
    expect(isKycVerified("advanced")).toBe(true);
    expect(isKycVerified("unverified")).toBe(false);
  });

  it("conserve des copies distinctes pour les éléments de navigation", () => {
    expect(copy.fr.cards).toBe("Cartes");
    expect(copy.ar.cards).toBe("البطاقات");
    expect(copy.fr.profile).not.toBe(copy.ar.profile);
    expect(copy.fr.language).not.toBe(copy.ar.language);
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
});
