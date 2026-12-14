import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const service = readFileSync(resolve(process.cwd(), "server/pin-reset.ts"), "utf8");
const migration = readFileSync(resolve(process.cwd(), "supabase/migrations/20261214150000_pin_reset_security.sql"), "utf8");

describe("pin reset security contract", () => {
  it("keeps reset challenges separate from login/signup OTP challenges", () => {
    expect(migration).toContain("create table if not exists public.pin_reset_challenges");
    expect(service).toContain("from(\"pin_reset_challenges\")");
    expect(service).not.toContain("from(\"otp_challenges\")");
  });

  it("enforces short expiry, five attempts and atomic server confirmation", () => {
    expect(migration).toContain("attempts_count >= 0 and attempts_count <= 5");
    expect(service).toContain("const RESET_TTL_MS = 5 * 60 * 1000");
    expect(migration).toContain("create or replace function public.confirm_pin_reset");
    expect(migration).toContain("for update;");
    expect(migration).toContain("update public.user_sessions");
  });

  it("does not log or persist the PIN in plaintext", () => {
    expect(service).toContain("hashPin(input.newPin)");
    expect(service).not.toMatch(/recordSecurityAudit\([^)]*newPin/);
    expect(migration).not.toContain("p_new_pin varchar");
  });
});
