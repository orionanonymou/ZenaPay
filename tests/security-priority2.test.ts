import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const routers = readFileSync(new URL("../server/routers.ts", import.meta.url), "utf8");
const migration = readFileSync(new URL("../supabase/migrations/20261213120000_priority2_security_hardening.sql", import.meta.url), "utf8");
const distributedMigration = readFileSync(new URL("../supabase/migrations/20261213130000_distributed_rate_limit.sql", import.meta.url), "utf8");
const retentionMigration = readFileSync(new URL("../supabase/migrations/20261213140000_rate_limit_bucket_retention.sql", import.meta.url), "utf8");
const rateLimit = readFileSync(new URL("../server/rate-limit.ts", import.meta.url), "utf8");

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

  it("utilise un compteur distribué et ne stocke pas la clé brute", () => {
    expect(rateLimit).toContain('.rpc("consume_rate_limit"');
    expect(rateLimit).toContain("createHash(\"sha256\")");
    expect(distributedMigration).toContain("create table if not exists public.rate_limit_buckets");
    expect(distributedMigration).toContain("security definer");
  });

  it("purge les buckets expirés via un job pg_cron protégé", () => {
    expect(retentionMigration).toContain("create extension if not exists pg_cron");
    expect(retentionMigration).toContain("purge_rate_limit_buckets");
    expect(retentionMigration).toContain("interval '8 days'");
    expect(retentionMigration).toContain("zenapay-rate-limit-bucket-purge");
    expect(retentionMigration).toContain("'17 3 * * *'");
    expect(retentionMigration).toContain("security definer");
  });
});
