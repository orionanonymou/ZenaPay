import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getSupabase } from "./supabase";
import { recordSecurityAudit } from "./security-audit";

export type StepUpAction = "create_card" | "top_up" | "reveal_card" | "change_phone";
const PIN_LOCKOUT_MS = 15 * 60 * 1000;
const TOKEN_TTL_MS = 3 * 60 * 1000;

type SecurityRow = { user_id: number; pin_hash: string | null; pin_failed_attempts: number; pin_locked_until: string | null };
function hashToken(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function hashPin(pin: string) { const salt = randomBytes(16); const derived = scryptSync(pin, salt, 64, { N: 16_384, r: 8, p: 1 }); return `scrypt$16384$8$1$${salt.toString("base64url")}$${derived.toString("base64url")}`; }
export function verifyPin(pin: string, encoded: string) { const [, nText, rText, pText, saltText, hashText] = encoded.split("$"); if (!nText || !rText || !pText || !saltText || !hashText) return false; try { const expected = Buffer.from(hashText, "base64url"); const actual = scryptSync(pin, Buffer.from(saltText, "base64url"), expected.length, { N: Number(nText), r: Number(rText), p: Number(pText) }); return expected.length === actual.length && timingSafeEqual(expected, actual); } catch { return false; } }
async function getSecurity(userId: number) { const { data, error } = await getSupabase().from("user_security").select("user_id,pin_hash,pin_failed_attempts,pin_locked_until").eq("user_id", userId).limit(1).maybeSingle(); if (error) throw new Error("DATABASE_UNAVAILABLE"); return data as SecurityRow | null; }

export async function setUserPin(userId: number, pin: string, currentPin?: string) {
  if (!/^\d{4}$/.test(pin)) throw new Error("PIN_INVALID");
  const security = await getSecurity(userId);
  if (security?.pin_hash && (!currentPin || !/^\d{4}$/.test(currentPin) || !verifyPin(currentPin, security.pin_hash))) {
    await recordSecurityAudit({ eventType: "security.pin_change_rejected", userId, status: "rejected" });
    throw new Error("CURRENT_PIN_REQUIRED");
  }
  const { error } = await getSupabase().from("user_security").upsert({ user_id: userId, pin_hash: hashPin(pin), pin_failed_attempts: 0, pin_locked_until: null, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  await recordSecurityAudit({ eventType: "security.pin_changed", userId, status: "accepted" });
  return { saved: true as const };
}

export async function issueStepUp(input: { userId: number; action: StepUpAction; pin: string; method: "pin" | "biometric"; requestIp?: string; deviceId?: string }) {
  const security = await getSecurity(input.userId);
  if (!security?.pin_hash) throw new Error("PIN_NOT_CONFIGURED");
  if (security.pin_locked_until && new Date(security.pin_locked_until).getTime() > Date.now()) throw new Error("PIN_LOCKED");
  if (!/^\d{4}$/.test(input.pin) || !verifyPin(input.pin, security.pin_hash)) {
    const failures = Number(security.pin_failed_attempts ?? 0) + 1;
    await getSupabase().from("user_security").update({ pin_failed_attempts: failures, pin_locked_until: failures >= 5 ? new Date(Date.now() + PIN_LOCKOUT_MS).toISOString() : null, updated_at: new Date().toISOString() }).eq("user_id", input.userId);
    await recordSecurityAudit({ eventType: failures >= 5 ? "security.pin_locked" : "security.pin_failed", userId: input.userId, requestIp: input.requestIp, deviceId: input.deviceId, status: failures >= 5 ? "blocked" : "rejected", metadata: { action: input.action, attempts: failures } });
    throw new Error(failures >= 5 ? "PIN_LOCKED" : "PIN_INVALID");
  }
  await getSupabase().from("user_security").update({ pin_failed_attempts: 0, pin_locked_until: null, updated_at: new Date().toISOString() }).eq("user_id", input.userId);
  const rawToken = randomBytes(32).toString("base64url");
  const { error } = await getSupabase().from("step_up_tokens").insert({ user_id: input.userId, token_hash: hashToken(rawToken), action: input.action, method: input.method, expires_at: new Date(Date.now() + TOKEN_TTL_MS).toISOString() });
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  await recordSecurityAudit({ eventType: "security.step_up_granted", userId: input.userId, requestIp: input.requestIp, deviceId: input.deviceId, status: "accepted", metadata: { action: input.action, method: input.method } });
  return { token: rawToken, expiresInSeconds: TOKEN_TTL_MS / 1000 };
}

export async function consumeStepUp(input: { userId: number; action: StepUpAction; token: string }) {
  if (!input.token || input.token.length > 200) throw new Error("STEP_UP_REQUIRED");
  const { data, error } = await getSupabase().from("step_up_tokens").select("id").eq("user_id", input.userId).eq("token_hash", hashToken(input.token)).eq("action", input.action).is("consumed_at", null).gt("expires_at", new Date().toISOString()).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  if (!data) throw new Error("STEP_UP_INVALID");
  const { data: consumed, error: consumeError } = await getSupabase().from("step_up_tokens").update({ consumed_at: new Date().toISOString() }).eq("id", data.id).is("consumed_at", null).select("id").maybeSingle();
  if (consumeError) throw new Error("DATABASE_UNAVAILABLE");
  if (!consumed) throw new Error("STEP_UP_INVALID");
  return true;
}
