import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const routers = readFileSync(new URL("../server/routers.ts", import.meta.url), "utf8");
const migration = readFileSync(new URL("../supabase/migrations/20261213120000_priority2_security_hardening.sql", import.meta.url), "utf8");

describe("Priorité 2 sécurité", () => {
  it("ne déclare pas la biométrie comme preuve step-up serveur", () => {
    expect(routers).toContain('pin: z.string().regex(/^\\d{4}$/) })).mutation');
    expect(routers).not.toContain('method: z.enum(["pin", "biometric"])');
    expect(migration).toContain("check (method = 'pin')");
  });

  it("exige une clé d’idempotence pour créer et recharger une carte", () => {
    expect(routers).toContain('idempotencyKey: z.string().trim().min(8).max(100), stepUpToken');
    expect(routers).not.toContain('idempotencyKey: z.string().trim().min(8).max(100).optional()');
  });
});
