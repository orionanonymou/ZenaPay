import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import { getSessionCookieName, getSessionCookieOptions } from "./_core/cookies";
import { getSupabase } from "./supabase";
import { upsertUser } from "./db";
import type { Request, Response } from "express";
import { recordSecurityAudit } from "./security-audit";
import { verifyPin } from "./step-up";

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 3;
const COOLDOWN_MS = 60 * 1000;
const WINDOW_HOUR_MS = 60 * 60 * 1000;
const WINDOW_DAY_MS = 24 * 60 * 60 * 1000;

type OtpChallenge = {
  id: number;
  phone: string;
  code_hmac: string;
  expires_at: string;
  attempts_count: number;
  status: "active" | "verified" | "expired" | "locked";
  created_at: string;
};

export function normalizeChadPhone(value: string) {
  const digits = value.replace(/[\s().-]/g, "");
  const normalized = digits.startsWith("00235") ? `+235${digits.slice(5)}` : digits.startsWith("235") ? `+${digits}` : digits.startsWith("+") ? digits : `+235${digits}`;
  if (!/^\+235[6-9]\d{7}$/.test(normalized)) throw new Error("PHONE_CHAD_INVALID");
  return normalized;
}

function getIp(req: Request) { return String(req.ip || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim().slice(0, 64); }
function hashCode(code: string) {
  if (!ENV.otpHmacSecret) throw new Error("OTP_HMAC_SECRET_MISSING");
  return createHmac("sha256", ENV.otpHmacSecret).update(code).digest("hex");
}
function sameHash(left: string, right: string) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
function generateCode() { return String(randomInt(0, 1_000_000)).padStart(6, "0"); }

async function getPreferredLocale(phone: string): Promise<"fr" | "ar"> {
  const { data } = await getSupabase().from("users").select("preferred_locale").eq("phone", phone).limit(1).maybeSingle();
  return data?.preferred_locale === "ar" ? "ar" : "fr";
}

async function deliverOtp(phone: string, code: string, locale: "fr" | "ar") {
  if (!ENV.otpSmsUrl || !ENV.otpSmsApiKey) throw new Error("OTP_DELIVERY_NOT_CONFIGURED");
  const message = locale === "ar" ? `رمز ZenaPay الخاص بك هو ${code}. تنتهي صلاحيته خلال 5 دقائق.` : `Votre code ZenaPay est ${code}. Il expire dans 5 minutes.`;
  const response = await fetch(ENV.otpSmsUrl, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${ENV.otpSmsApiKey}` }, body: JSON.stringify({ to: phone, senderId: "ZENAPAY", message, templateName: `zenapay_otp_${locale}`, language: locale }) });
  if (!response.ok) throw new Error("OTP_DELIVERY_FAILED");
}

async function countChallenges(column: "phone" | "request_ip" | "device_id", value: string, since: string) {
  const { count, error } = await getSupabase().from("otp_challenges").select("id", { count: "exact", head: true }).eq(column, value).gte("created_at", since);
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return count ?? 0;
}

async function findLatestActive(phone: string) {
  const { data, error } = await getSupabase().from("otp_challenges").select("id,phone,code_hmac,expires_at,attempts_count,status,created_at").eq("phone", phone).eq("status", "active").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return data as OtpChallenge | null;
}

export async function requestOtp(phoneInput: string, req: Request, requestedLocale?: "fr" | "ar") {
  const phone = normalizeChadPhone(phoneInput);
  const supabase = getSupabase();
  const now = new Date();
  const hourAgo = new Date(now.getTime() - WINDOW_HOUR_MS).toISOString();
  const dayAgo = new Date(now.getTime() - WINDOW_DAY_MS).toISOString();
  const ip = getIp(req);
  const deviceId = String(req.headers["x-device-id"] ?? "").slice(0, 128) || "unknown";
  const [recentPhone, dailyPhone, recentIp, recentDevice] = await Promise.all([
    countChallenges("phone", phone, hourAgo),
    countChallenges("phone", phone, dayAgo),
    countChallenges("request_ip", ip, hourAgo),
    countChallenges("device_id", deviceId, hourAgo),
  ]);
  if (recentPhone >= 3 || dailyPhone >= 5 || recentIp >= 20 || recentDevice >= 10) {
    await recordSecurityAudit({ eventType: "otp.rate_limited", phone, requestIp: ip, deviceId, status: "blocked", metadata: { recentPhone, dailyPhone, recentIp, recentDevice } });
    throw new Error("OTP_RATE_LIMITED");
  }

  const { data: last, error: lastError } = await supabase.from("otp_challenges").select("created_at").eq("phone", phone).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (lastError) throw new Error("DATABASE_UNAVAILABLE");
  const cooldownMs = recentPhone >= 2 ? 2 * COOLDOWN_MS : COOLDOWN_MS;
  if (last && now.getTime() - new Date(last.created_at).getTime() < cooldownMs) {
    await recordSecurityAudit({ eventType: "otp.cooldown", phone, requestIp: ip, deviceId, status: "blocked", metadata: { cooldownSeconds: cooldownMs / 1000 } });
    throw new Error("OTP_COOLDOWN");
  }

  const code = generateCode();
  const locale = requestedLocale ?? await getPreferredLocale(phone);
  const { error: expireError } = await supabase.from("otp_challenges").update({ status: "expired" }).eq("phone", phone).eq("status", "active");
  if (expireError) throw new Error("DATABASE_UNAVAILABLE");
  const { error: insertError } = await supabase.from("otp_challenges").insert({ phone, code_hmac: hashCode(code), expires_at: new Date(now.getTime() + OTP_TTL_MS).toISOString(), request_ip: ip, device_id: deviceId });
  if (insertError) throw new Error("DATABASE_UNAVAILABLE");
  try { await deliverOtp(phone, code, locale); } catch (error) { await supabase.from("otp_challenges").update({ status: "expired" }).eq("phone", phone).eq("status", "active"); await recordSecurityAudit({ eventType: "otp.delivery_failed", phone, requestIp: ip, deviceId, status: "failed", metadata: { locale, templateName: `zenapay_otp_${locale}` } }); throw error; }
  await recordSecurityAudit({ eventType: "otp.requested", phone, requestIp: ip, deviceId, status: "accepted" });
  return { accepted: true as const, expiresInSeconds: OTP_TTL_MS / 1000, maskedPhone: `${phone.slice(0, 6)}****${phone.slice(-2)}` };
}

export async function verifyOtp(phoneInput: string, code: string, req: Request, res: Response) {
  const phone = normalizeChadPhone(phoneInput);
  const challenge = await findLatestActive(phone);
  const supabase = getSupabase();
  const ip = getIp(req);
  const deviceId = String(req.headers["x-device-id"] ?? "").slice(0, 128) || "unknown";
  if (!challenge || new Date(challenge.expires_at).getTime() <= Date.now()) {
    if (challenge) await supabase.from("otp_challenges").update({ status: "expired" }).eq("id", challenge.id);
    await recordSecurityAudit({ eventType: "otp.expired", phone, requestIp: ip, deviceId, status: "rejected" });
    throw new Error("OTP_EXPIRED");
  }
  if (challenge.attempts_count >= MAX_ATTEMPTS) { await supabase.from("otp_challenges").update({ status: "locked" }).eq("id", challenge.id); await recordSecurityAudit({ eventType: "otp.locked", phone, requestIp: ip, deviceId, status: "blocked" }); throw new Error("OTP_LOCKED"); }
  const valid = /^\d{6}$/.test(code) && sameHash(challenge.code_hmac, hashCode(code));
  if (!valid) {
    const attempts = challenge.attempts_count + 1;
    await supabase.from("otp_challenges").update({ attempts_count: attempts, status: attempts >= MAX_ATTEMPTS ? "locked" : "active" }).eq("id", challenge.id);
    await recordSecurityAudit({ eventType: attempts >= MAX_ATTEMPTS ? "otp.locked" : "otp.failed", phone, requestIp: ip, deviceId, status: attempts >= MAX_ATTEMPTS ? "blocked" : "rejected", metadata: { attempts } });
    throw new Error("OTP_INVALID");
  }
  const { error: verifyError } = await supabase.from("otp_challenges").update({ status: "verified", verified_at: new Date().toISOString() }).eq("id", challenge.id);
  if (verifyError) throw new Error("DATABASE_UNAVAILABLE");
  await supabase.from("otp_challenges").update({ status: "expired" }).eq("phone", phone).eq("status", "active").neq("id", challenge.id);
  await recordSecurityAudit({ eventType: "otp.verified", phone, requestIp: ip, deviceId, status: "accepted" });
  const openId = `phone:${phone}`;
  await upsertUser({ openId, phone, loginMethod: "otp", name: `Client ${phone.slice(-4)}`, lastSignedIn: new Date() });
  const token = await sdk.createSessionToken(openId, { name: `Client ${phone.slice(-4)}` });
  res.cookie(getSessionCookieName(req), token, getSessionCookieOptions(req));
  return { success: true as const, phone };
}

export async function loginWithPin(phoneInput: string, pin: string, req: Request, res: Response) {
  const phone = normalizeChadPhone(phoneInput);
  const { data: user, error: userError } = await getSupabase().from("users").select("id,open_id,name,status").eq("phone", phone).limit(1).maybeSingle();
  if (userError) throw new Error("DATABASE_UNAVAILABLE");
  if (!user || user.status !== "active") throw new Error("PIN_LOGIN_INVALID");
  const { data: security, error: securityError } = await getSupabase().from("user_security").select("pin_hash").eq("user_id", user.id).limit(1).maybeSingle();
  if (securityError) throw new Error("DATABASE_UNAVAILABLE");
  if (!security?.pin_hash || !/^\d{4}$/.test(pin) || !verifyPin(pin, security.pin_hash)) { await recordSecurityAudit({ eventType: "pin_login_failed", userId: Number(user.id), requestIp: req.ip, status: "rejected" }); throw new Error("PIN_LOGIN_INVALID"); }
  await recordSecurityAudit({ eventType: "pin_login_success", userId: Number(user.id), requestIp: req.ip, status: "accepted" });
  const token = await sdk.createSessionToken(user.open_id, { name: user.name ?? `Client ${phone.slice(-4)}` });
  res.cookie(getSessionCookieName(req), token, getSessionCookieOptions(req));
  return { success: true as const, phone };
}
