import { TRPCError } from "@trpc/server";

const buckets = new Map<string, { count: number; resetAt: number }>();
const MAX_BUCKETS = 20_000;

function cleanup(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function assertRateLimit(input: { scope: string; key: string; limit: number; windowMs: number }) {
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

export function requestKey(ip: string | undefined, deviceId?: string) {
  return `${ip || "unknown"}:${(deviceId || "").slice(0, 128)}`;
}
