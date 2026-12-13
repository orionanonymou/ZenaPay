import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword, verifyTotp } from "../server/admin-auth";

const routers = readFileSync(new URL("../server/routers.ts", import.meta.url), "utf8");
const trpc = readFileSync(new URL("../server/_core/trpc.ts", import.meta.url), "utf8");
const adminLayout = readFileSync(new URL("../app/admin/_layout.tsx", import.meta.url), "utf8");
const adminAuth = readFileSync(new URL("../server/admin-auth.ts", import.meta.url), "utf8");

const adminProtectedEndpoints = [
  "dashboard.summary",
  "dashboard.activity",
  "users.list",
  "users.detail",
  "adminCards.list",
  "adminCards.detail",
  "cardPlans.adminList",
  "cardPlans.adminUpsert",
  "kyc.adminList",
  "kyc.adminDetail",
  "kyc.adminAudit",
  "kyc.adminPending",
  "kyc.adminDocumentUrl",
  "kyc.adminReview",
];

describe("parcours admin sécurisé", () => {
  it("vérifie le hash scrypt et refuse un mauvais mot de passe", () => {
    const encoded = hashPassword("MotDePasse-Test-2026!");
    expect(encoded.startsWith("scrypt$16384$8$1$")).toBe(true);
    expect(verifyPassword("MotDePasse-Test-2026!", encoded)).toBe(true);
    expect(verifyPassword("mauvais-mot-de-passe", encoded)).toBe(false);
  });

  it("vérifie un code TOTP RFC 6238 et rejette les formats invalides", () => {
    const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
    expect(verifyTotp("287082", secret, 59_000)).toBe(true);
    expect(verifyTotp("287083", secret, 59_000)).toBe(false);
    expect(verifyTotp("12345", secret, 59_000)).toBe(false);
  });

  it("réserve les procédures sensibles à une session admin active", () => {
    expect(trpc).toContain("ctx.user.role !== \"admin\"");
    expect(trpc).toContain("ctx.adminSession.userId !== ctx.user.id");
    for (const endpoint of adminProtectedEndpoints) {
      const [, procedureName] = endpoint.split(".");
      expect(routers, endpoint).toContain(`${procedureName}: adminProcedure`);
    }
  });

  it("impose le parcours mot de passe puis 2FA et protège les cookies admin", () => {
    expect(adminAuth).toContain('const CHALLENGE_COOKIE = "tchadpay_admin_challenge"');
    expect(adminAuth).toContain('const ACTIVE_COOKIE = "tchadpay_admin_session"');
    expect(adminAuth).toContain('kind: "challenge"');
    expect(adminAuth).toContain('kind: "active"');
    expect(adminAuth).toContain("totp_enabled");
    expect(adminAuth).toContain("failed_attempts");
    expect(adminAuth).toContain("locked_until");
    expect(adminLayout).toContain('pathname.endsWith("/admin/login") || pathname.endsWith("/admin/2fa")');
    expect(adminLayout).toContain("<Redirect href={\"/admin/login\" as never} />");
  });

  it("protège les décisions KYC, les documents signés et l’audit", () => {
    expect(routers).toContain("adminDocumentUrl: adminProcedure");
    expect(routers).toContain("createPrivateKycSignedUrl(key, 60)");
    expect(routers).toContain("addKycViewAudit(input.submissionId, ctx.user.id)");
    expect(routers).toContain('input.status === "rejected" && (!input.reason || input.reason.trim().length < 5)');
    expect(routers).toContain('const tier = input.status === "rejected" ? "unverified" : "verified"');
    expect(routers).toContain('eventType: `kyc.${input.status}`');
  });
});
