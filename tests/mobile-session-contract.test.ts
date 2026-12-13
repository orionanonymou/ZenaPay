import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const store = readFileSync(resolve(process.cwd(), "server/user-session-store.ts"), "utf8");
const migration = readFileSync(resolve(process.cwd(), "supabase/migrations/20261213150000_mobile_session_rotation.sql"), "utf8");

describe("mobile session security contract", () => {
  it("uses short-lived opaque access tokens and longer refresh tokens", () => {
    expect(store).toContain("const ACCESS_TTL_MS = 15 * 60 * 1000");
    expect(store).toContain("const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000");
    expect(store).toContain("createHash(\"sha256\")");
  });

  it("defines atomic single-use rotation and scheduled purge", () => {
    expect(migration).toContain("create or replace function public.rotate_user_session");
    expect(migration).toContain("for update;");
    expect(migration).toContain("replaced_by_session_id = p_new_session_id");
    expect(migration).toContain("create or replace function public.purge_user_sessions");
    expect(migration).toContain("zenapay-user-session-purge");
  });

  it("keeps refresh secrets out of application logs", () => {
    expect(store).not.toMatch(/console\.(log|info|debug).*refreshToken/);
    expect(store).not.toMatch(/console\.(log|info|debug).*accessToken/);
  });
});
