import { createHmac, randomInt } from "node:crypto";
import type { Request, Response } from "express";
import { ENV } from "./_core/env";
import { deliverOtp, normalizeChadPhone } from "./otp";
import { getSupabase } from "./supabase";
import { hashPin } from "./step-up";
import { issueManagedSession } from "./user-session-store";
import { recordSecurityAudit } from "./security-audit";

const RESET_TTL_MS = 5 * 60 * 1000;
const RESET_COOLDOWN_MS = 60 * 1000;

function getIp(req: Request) {
  return String(req.ip || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim().slice(0, 64);
}

function hashCode(code: string) {
  if (!ENV.otpHmacSecret) throw new Error("OTP_HMAC_SECRET_MISSING");
  return createHmac("sha256", ENV.otpHmacSecret).update(code).digest("hex");
}

function generateCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export async function requestPinReset(input: { phone: string; locale?: "fr" | "ar"; req: Request }) {
  const phone = normalizeChadPhone(input.phone);
  const supabase = getSupabase();
  const ip = getIp(input.req);
  const deviceId = String(input.req.headers["x-device-id"] ?? "").slice(0, 128) || "unknown";
  const { data: user, error: userError } = await supabase.from("users").select("id,status").eq("phone", phone).limit(1).maybeSingle();
  if (userError) throw new Error("DATABASE_UNAVAILABLE");

  if (!user || user.status !== "active") {
    await recordSecurityAudit({ eventType: "pin_reset.requested", phone, requestIp: ip, deviceId, status: "accepted", metadata: { account: "unavailable" } });
    return { accepted: true as const, challengeId: null, expiresInSeconds: RESET_TTL_MS / 1000 };
  }

  const { data: last, error: lastError } = await supabase.from("pin_reset_challenges").select("created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (lastError) throw new Error("DATABASE_UNAVAILABLE");
  if (last && Date.now() - new Date(last.created_at).getTime() < RESET_COOLDOWN_MS) throw new Error("PIN_RESET_COOLDOWN");

  const code = generateCode();
  await supabase.from("pin_reset_challenges").update({ status: "expired" }).eq("user_id", user.id).eq("status", "active");
  const { data: challenge, error: insertError } = await supabase.from("pin_reset_challenges").insert({ user_id: user.id, phone, code_hmac: hashCode(code), expires_at: new Date(Date.now() + RESET_TTL_MS).toISOString(), request_ip: ip, device_id: deviceId }).select("id").single();
  if (insertError || !challenge) throw new Error("DATABASE_UNAVAILABLE");

  try {
    await deliverOtp(phone, code, input.locale ?? "fr");
  } catch (error) {
    await supabase.from("pin_reset_challenges").update({ status: "expired" }).eq("id", challenge.id);
    await recordSecurityAudit({ eventType: "pin_reset.delivery_failed", userId: Number(user.id), phone, requestIp: ip, deviceId, status: "failed" });
    throw error;
  }

  await recordSecurityAudit({ eventType: "pin_reset.requested", userId: Number(user.id), phone, requestIp: ip, deviceId, status: "accepted" });
  return { accepted: true as const, challengeId: String(challenge.id), expiresInSeconds: RESET_TTL_MS / 1000 };
}

export async function confirmPinReset(input: { challengeId: string; code: string; newPin: string; req: Request; res: Response }) {
  if (!/^[0-9a-f-]{36}$/.test(input.challengeId) || !/^\d{6}$/.test(input.code) || !/^\d{4}$/.test(input.newPin)) throw new Error("PIN_RESET_INVALID");
  const ip = getIp(input.req);
  const deviceId = String(input.req.headers["x-device-id"] ?? "").slice(0, 128) || "unknown";
  const { data, error } = await getSupabase().rpc("confirm_pin_reset", {
    p_challenge_id: input.challengeId,
    p_code_hmac: hashCode(input.code),
    p_new_pin_hash: hashPin(input.newPin),
    p_request_ip: ip,
    p_device_id: deviceId,
  });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row?.result_code) throw new Error("DATABASE_UNAVAILABLE");
  if (row.result_code !== "success") throw new Error(`PIN_RESET_${String(row.result_code).toUpperCase()}`);
  return issueManagedSession({ userOpenId: String(row.user_open_id), deviceId, req: input.req, res: input.res });
}
