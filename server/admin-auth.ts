import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import type { Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";

import { adminCredentials, adminSessions, users, type User } from "../drizzle/schema";
import { getDb } from "./db";

const CHALLENGE_COOKIE = "tchadpay_admin_challenge";
const ACTIVE_COOKIE = "tchadpay_admin_session";
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_LOGIN_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function isSecureRequest(req: Request) {
  if (req.protocol === "https") return true;
  const forwarded = req.headers["x-forwarded-proto"];
  return typeof forwarded === "string" && forwarded.split(",").some((value) => value.trim() === "https");
}

function cookieOptions(req: Request) {
  const secure = isSecureRequest(req);
  return { httpOnly: true, sameSite: secure ? "strict" as const : "lax" as const, secure, path: "/" };
}

function cookieName(req: Request, name: string) {
  return isSecureRequest(req) ? `__Host-${name}` : name;
}

function sha256(value: string) { return createHash("sha256").update(value).digest("hex"); }

function getEncryptionKey() {
  const value = process.env.ADMIN_TOTP_ENCRYPTION_KEY;
  if (!value) throw new Error("ADMIN_TOTP_ENCRYPTION_KEY is required");
  const key = /^[a-f0-9]{64}$/i.test(value) ? Buffer.from(value, "hex") : Buffer.from(value, "base64");
  if (key.length !== 32) throw new Error("ADMIN_TOTP_ENCRYPTION_KEY must decode to 32 bytes");
  return key;
}

export function encryptTotpSecret(secret: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return `${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${ciphertext.toString("base64url")}`;
}

function decryptTotpSecret(payload: string) {
  const [ivText, tagText, ciphertextText] = payload.split(".");
  if (!ivText || !tagText || !ciphertextText) throw new Error("Invalid TOTP secret payload");
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextText, "base64url")), decipher.final()]).toString("utf8");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64, { N: 16_384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export function verifyPassword(password: string, encoded: string) {
  const [, nText, rText, pText, saltText, hashText] = encoded.split("$");
  if (!nText || !rText || !pText || !saltText || !hashText) return false;
  try {
    const expected = Buffer.from(hashText, "base64url");
    const actual = scryptSync(password, Buffer.from(saltText, "base64url"), expected.length, { N: Number(nText), r: Number(rText), p: Number(pText) });
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch { return false; }
}

function base32Decode(value: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = value.toUpperCase().replace(/=+$/, "").replace(/\s/g, "");
  let bits = "";
  for (const char of clean) { const index = alphabet.indexOf(char); if (index < 0) throw new Error("Invalid base32 secret"); bits += index.toString(2).padStart(5, "0"); }
  const bytes = []; for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function verifyTotp(code: string, secret: string, now = Date.now()) {
  if (!/^\d{6}$/.test(code)) return false;
  const key = base32Decode(secret);
  const counter = Math.floor(now / 1000 / 30);
  for (let offset = -1; offset <= 1; offset += 1) {
    const buffer = Buffer.alloc(8); buffer.writeBigUInt64BE(BigInt(counter + offset));
    const digest = createHmac("sha1", key).update(buffer).digest();
    const position = digest[digest.length - 1] & 0x0f;
    const binary = ((digest[position] & 0x7f) << 24) | (digest[position + 1] << 16) | (digest[position + 2] << 8) | digest[position + 3];
    if (String(binary % 1_000_000).padStart(6, "0") === code) return true;
  }
  return false;
}

function setCookie(res: Response, req: Request, name: string, value: string, maxAge: number) { res.cookie(cookieName(req, name), value, { ...cookieOptions(req), maxAge }); }
function clearCookie(res: Response, req: Request, name: string) { res.clearCookie(cookieName(req, name), cookieOptions(req)); }
function getCookie(req: Request, name: string) { return req.headers.cookie ? parseCookieHeader(req.headers.cookie)[cookieName(req, name)] : undefined; }

async function getCredential(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(adminCredentials).where(eq(adminCredentials.email, email.trim().toLowerCase())).limit(1);
  return result[0];
}

export async function beginAdminLogin(email: string, password: string, req: Request, res: Response) {
  const credential = await getCredential(email);
  const now = new Date();
  const db = await getDb();
  const validWindow = credential && (!credential.lockedUntil || credential.lockedUntil <= now);
  const valid = Boolean(credential && validWindow && verifyPassword(password, credential.passwordHash));
  if (!valid) {
    if (credential && db) {
      const failures = credential.failedAttempts + 1;
      await db.update(adminCredentials).set({ failedAttempts: failures, lockedUntil: failures >= MAX_LOGIN_FAILURES ? new Date(Date.now() + LOCKOUT_MS) : null }).where(eq(adminCredentials.id, credential.id));
    }
    throw new Error("ADMIN_LOGIN_INVALID");
  }
  if (!db || !credential) throw new Error("ADMIN_AUTH_UNAVAILABLE");
  await db.update(adminCredentials).set({ failedAttempts: 0, lockedUntil: null }).where(eq(adminCredentials.id, credential.id));
  const rawToken = randomBytes(32).toString("base64url");
  await db.insert(adminSessions).values({ tokenHash: sha256(rawToken), userId: credential.userId, kind: "challenge", expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS) });
  setCookie(res, req, CHALLENGE_COOKIE, rawToken, CHALLENGE_TTL_MS);
  return { challengeRequired: true as const, expiresInSeconds: CHALLENGE_TTL_MS / 1000 };
}

export async function verifyAdminChallenge(code: string, req: Request, res: Response) {
  const rawChallenge = getCookie(req, CHALLENGE_COOKIE);
  const db = await getDb();
  if (!rawChallenge || !db) throw new Error("ADMIN_CHALLENGE_INVALID");
  const challenge = (await db.select().from(adminSessions).where(and(eq(adminSessions.tokenHash, sha256(rawChallenge)), eq(adminSessions.kind, "challenge"), isNull(adminSessions.revokedAt), gt(adminSessions.expiresAt, new Date()))).limit(1))[0];
  if (!challenge) throw new Error("ADMIN_CHALLENGE_INVALID");
  const credential = (await db.select().from(adminCredentials).where(eq(adminCredentials.userId, challenge.userId)).limit(1))[0];
  if (!credential || credential.totpEnabled !== 1 || !verifyTotp(code, decryptTotpSecret(credential.totpSecretCiphertext))) throw new Error("ADMIN_2FA_INVALID");
  await db.update(adminSessions).set({ revokedAt: new Date() }).where(eq(adminSessions.id, challenge.id));
  const rawSession = randomBytes(32).toString("base64url");
  await db.insert(adminSessions).values({ tokenHash: sha256(rawSession), userId: challenge.userId, kind: "active", expiresAt: new Date(Date.now() + SESSION_TTL_MS), lastSeenAt: new Date() });
  setCookie(res, req, ACTIVE_COOKIE, rawSession, SESSION_TTL_MS);
  clearCookie(res, req, CHALLENGE_COOKIE);
  return { authenticated: true as const };
}

export async function authenticateAdminRequest(req: Request) {
  const rawSession = getCookie(req, ACTIVE_COOKIE);
  if (!rawSession) return null;
  const db = await getDb();
  if (!db) return null;
  const session = (await db.select().from(adminSessions).where(and(eq(adminSessions.tokenHash, sha256(rawSession)), eq(adminSessions.kind, "active"), isNull(adminSessions.revokedAt), gt(adminSessions.expiresAt, new Date()))).limit(1))[0];
  if (!session) return null;
  const user = (await db.select().from(users).where(eq(users.id, session.userId)).limit(1))[0];
  if (!user || user.role !== "admin") return null;
  await db.update(adminSessions).set({ lastSeenAt: new Date() }).where(eq(adminSessions.id, session.id));
  return { user, session };
}

export async function revokeAdminSession(req: Request, res: Response) {
  const rawSession = getCookie(req, ACTIVE_COOKIE);
  const db = await getDb();
  if (rawSession && db) await db.update(adminSessions).set({ revokedAt: new Date() }).where(eq(adminSessions.tokenHash, sha256(rawSession)));
  clearCookie(res, req, ACTIVE_COOKIE); clearCookie(res, req, CHALLENGE_COOKIE);
}

export function adminCookieNames() { return { active: ACTIVE_COOKIE, challenge: CHALLENGE_COOKIE }; }
