import { count, desc, eq, and, gt, gte, lt } from "drizzle-orm";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { otpChallenges } from "../drizzle/schema";
import { getDb, upsertUser } from "./db";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import { getSessionCookieName, getSessionCookieOptions } from "./_core/cookies";
import type { Request, Response } from "express";

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 3;
const COOLDOWN_MS = 60 * 1000;
const WINDOW_HOUR_MS = 60 * 60 * 1000;
const WINDOW_DAY_MS = 24 * 60 * 60 * 1000;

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
function sameHash(left: string, right: string) { return timingSafeEqual(Buffer.from(left, "hex"), Buffer.from(right, "hex")); }
function generateCode() { return String(randomInt(0, 1_000_000)).padStart(6, "0"); }

async function deliverOtp(phone: string, code: string) {
  if (!ENV.otpSmsUrl || !ENV.otpSmsApiKey) throw new Error("OTP_DELIVERY_NOT_CONFIGURED");
  const response = await fetch(ENV.otpSmsUrl, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${ENV.otpSmsApiKey}` }, body: JSON.stringify({ to: phone, senderId: "TCHADPAY", message: `Votre code TchadPay est ${code}. Il expire dans 5 minutes.` }) });
  if (!response.ok) throw new Error("OTP_DELIVERY_FAILED");
}

export async function requestOtp(phoneInput: string, req: Request) {
  const phone = normalizeChadPhone(phoneInput);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const now = new Date();
  const hourAgo = new Date(now.getTime() - WINDOW_HOUR_MS);
  const dayAgo = new Date(now.getTime() - WINDOW_DAY_MS);
  const ip = getIp(req);
  const recentPhone = await db.select({ value: count() }).from(otpChallenges).where(and(eq(otpChallenges.phone, phone), gte(otpChallenges.createdAt, hourAgo)));
  const dailyPhone = await db.select({ value: count() }).from(otpChallenges).where(and(eq(otpChallenges.phone, phone), gte(otpChallenges.createdAt, dayAgo)));
  const recentIp = await db.select({ value: count() }).from(otpChallenges).where(and(eq(otpChallenges.requestIp, ip), gte(otpChallenges.createdAt, hourAgo)));
  if (Number(recentPhone[0]?.value ?? 0) >= 3 || Number(dailyPhone[0]?.value ?? 0) >= 5 || Number(recentIp[0]?.value ?? 0) >= 20) throw new Error("OTP_RATE_LIMITED");
  const last = (await db.select().from(otpChallenges).where(eq(otpChallenges.phone, phone)).orderBy(desc(otpChallenges.createdAt)).limit(1))[0];
  if (last && now.getTime() - last.createdAt.getTime() < COOLDOWN_MS) throw new Error("OTP_COOLDOWN");
  const code = generateCode();
  await db.update(otpChallenges).set({ status: "expired" }).where(and(eq(otpChallenges.phone, phone), eq(otpChallenges.status, "active")));
  await db.insert(otpChallenges).values({ phone, codeHmac: hashCode(code), expiresAt: new Date(now.getTime() + OTP_TTL_MS), requestIp: ip, deviceId: String(req.headers["x-device-id"] ?? "").slice(0, 128) || null });
  try { await deliverOtp(phone, code); } catch (error) { await db.update(otpChallenges).set({ status: "expired" }).where(and(eq(otpChallenges.phone, phone), eq(otpChallenges.status, "active"))); throw error; }
  return { accepted: true as const, expiresInSeconds: OTP_TTL_MS / 1000, maskedPhone: `${phone.slice(0, 6)}****${phone.slice(-2)}` };
}

export async function verifyOtp(phoneInput: string, code: string, req: Request, res: Response) {
  const phone = normalizeChadPhone(phoneInput);
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const challenge = (await db.select().from(otpChallenges).where(and(eq(otpChallenges.phone, phone), eq(otpChallenges.status, "active"))).orderBy(desc(otpChallenges.createdAt)).limit(1))[0];
  if (!challenge || challenge.expiresAt.getTime() <= Date.now()) { if (challenge) await db.update(otpChallenges).set({ status: "expired" }).where(eq(otpChallenges.id, challenge.id)); throw new Error("OTP_EXPIRED"); }
  if (challenge.attemptsCount >= MAX_ATTEMPTS) { await db.update(otpChallenges).set({ status: "locked" }).where(eq(otpChallenges.id, challenge.id)); throw new Error("OTP_LOCKED"); }
  const valid = /^\d{6}$/.test(code) && sameHash(challenge.codeHmac, hashCode(code));
  if (!valid) { const attempts = challenge.attemptsCount + 1; await db.update(otpChallenges).set({ attemptsCount: attempts, status: attempts >= MAX_ATTEMPTS ? "locked" : "active" }).where(eq(otpChallenges.id, challenge.id)); throw new Error("OTP_INVALID"); }
  await db.update(otpChallenges).set({ status: "verified", verifiedAt: new Date() }).where(eq(otpChallenges.id, challenge.id));
  const openId = `phone:${phone}`;
  await upsertUser({ openId, phone, loginMethod: "otp", name: `Client ${phone.slice(-4)}`, lastSignedIn: new Date() });
  const token = await sdk.createSessionToken(openId, { name: `Client ${phone.slice(-4)}` });
  res.cookie(getSessionCookieName(req), token, getSessionCookieOptions(req));
  return { success: true as const, phone };
}
