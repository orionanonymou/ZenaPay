import { createHash } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { getSupabase } from "./supabase";

const buckets = new Map<string, { count: number; resetAt: number }>();
const MAX_BUCKETS = 20_000;

function cleanup(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

function localRateLimit(input: { scope: string; key: string; limit: number; windowMs: number }) {
  const now = Date.now();
  cleanup(now);
  const bucketKey = `${input.scope}:${input.key}`;
  const current = buckets.get(bucketKey);
  if (!current || current.resetAt <= now) {
    buckets.set(bucketKey, { count: 1, resetAt: now + input.windowMs });
    return;
  }
  current.count += 1;
  if (current.count > input.limit) {
    throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "RATE_LIMITED" });
  }
}

function hashedKey(scope: string, key: string) {
  return createHash("sha256").update(`${scope}:${key}`, "utf8").digest("hex");
}

/**
 * Distributed limiter backed by an atomic Supabase RPC. If the database cannot
 * be reached, the bounded in-process limiter remains active instead of failing open.
 */
export async function assertRateLimit(input: { scope: string; key: string; limit: number; windowMs: number }) {
  if (!Number.isInteger(input.limit) || input.limit < 1 || !Number.isInteger(input.windowMs) || input.windowMs < 1000) {
    throw new Error("RATE_LIMIT_CONFIGURATION_INVALID");
  }
  try {
    const { data, error } = await getSupabase().rpc("consume_rate_limit", {
      p_scope: input.scope.slice(0, 80),
      p_key_hash: hashedKey(input.scope, input.key),
      p_limit: input.limit,
      p_window_seconds: Math.ceil(input.windowMs / 1000),
    });
    if (error) throw error;
    const result = Array.isArray(data) ? data[0] : data;
    if (!result || result.allowed !== true) {
      throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "RATE_LIMITED" });
    }
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    localRateLimit(input);
  }
}

export function requestKey(ip: string | undefined, deviceId?: string) {
  return `${ip || "unknown"}:${(deviceId || "").slice(0, 128)}`;
}
