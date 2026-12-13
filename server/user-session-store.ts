import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { getSessionCookieName, getSessionCookieOptions } from "./_core/cookies";
import { getSupabase } from "./supabase";

const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const REFRESH_COOKIE = "zenapay_refresh";
const SECURE_REFRESH_COOKIE = "__Host-zenapay_refresh";

type SessionRow = { user_open_id: string; session_id: string };

function isSecureRequest(req: Request) {
  if (req.protocol === "https") return true;
  const forwarded = req.headers["x-forwarded-proto"];
  return typeof forwarded === "string" && forwarded.split(",").some((value) => value.trim() === "https");
}

function refreshCookieName(req: Request) {
  return isSecureRequest(req) ? SECURE_REFRESH_COOKIE : REFRESH_COOKIE;
}

function hashToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function newToken(bytes = 48) {
  return randomBytes(bytes).toString("base64url");
}

export function getRefreshToken(req: Request) {
  const headerToken = req.headers["x-refresh-token"];
  if (typeof headerToken === "string" && headerToken.length > 0) return headerToken;
  if (!req.headers.cookie) return undefined;
  return parseCookieHeader(req.headers.cookie)[refreshCookieName(req)];
}

export function setRefreshCookie(req: Request, res: Response, token: string) {
  res.cookie(refreshCookieName(req), token, {
    ...getSessionCookieOptions(req),
    maxAge: REFRESH_TTL_MS,
  });
}

export function clearRefreshCookie(req: Request, res: Response) {
  res.clearCookie(refreshCookieName(req), {
    ...getSessionCookieOptions(req),
    maxAge: -1,
  });
}

export function clearAccessCookie(req: Request, res: Response) {
  res.clearCookie(getSessionCookieName(req), {
    ...getSessionCookieOptions(req),
    maxAge: -1,
  });
}

export async function issueManagedSession(input: { userOpenId: string; deviceId?: string; req: Request; res: Response }) {
  const accessToken = newToken(32);
  const refreshToken = newToken(48);
  const now = Date.now();
  const accessExpiresAt = new Date(now + ACCESS_TTL_MS).toISOString();
  const refreshExpiresAt = new Date(now + REFRESH_TTL_MS).toISOString();
  const sessionId = randomUUID();
  const familyId = randomUUID();
  const { error } = await getSupabase().from("user_sessions").insert({
    session_id: sessionId,
    family_id: familyId,
    user_open_id: input.userOpenId,
    device_id: input.deviceId?.slice(0, 128) || null,
    access_token_hash: hashToken(accessToken),
    refresh_token_hash: hashToken(refreshToken),
    access_expires_at: accessExpiresAt,
    refresh_expires_at: refreshExpiresAt,
  });
  if (error) throw new Error("SESSION_STORE_UNAVAILABLE");
  input.res.cookie(getSessionCookieName(input.req), accessToken, { ...getSessionCookieOptions(input.req), maxAge: ACCESS_TTL_MS });
  setRefreshCookie(input.req, input.res, refreshToken);
  return { success: true as const, accessToken, refreshToken, accessExpiresInSeconds: ACCESS_TTL_MS / 1000, refreshExpiresInSeconds: REFRESH_TTL_MS / 1000 };
}

export async function validateManagedAccessToken(token: string | undefined) {
  if (!token) return null;
  const { data, error } = await getSupabase().from("user_sessions").select("user_open_id,session_id").eq("access_token_hash", hashToken(token)).is("revoked_at", null).gt("access_expires_at", new Date().toISOString()).limit(1).maybeSingle();
  if (error || !data) return null;
  await getSupabase().from("user_sessions").update({ last_seen_at: new Date().toISOString() }).eq("session_id", data.session_id).is("revoked_at", null);
  return data as SessionRow;
}

export async function rotateManagedSession(input: { refreshToken: string; deviceId?: string; req: Request; res: Response }) {
  const accessToken = newToken(32);
  const refreshToken = newToken(48);
  const newSessionId = randomUUID();
  const accessExpiresAt = new Date(Date.now() + ACCESS_TTL_MS).toISOString();
  const refreshExpiresAt = new Date(Date.now() + REFRESH_TTL_MS).toISOString();
  const { data, error } = await getSupabase().rpc("rotate_user_session", {
    p_refresh_token_hash: hashToken(input.refreshToken),
    p_new_session_id: newSessionId,
    p_new_access_token_hash: hashToken(accessToken),
    p_new_refresh_token_hash: hashToken(refreshToken),
    p_access_expires_at: accessExpiresAt,
    p_refresh_expires_at: refreshExpiresAt,
    p_device_id: input.deviceId?.slice(0, 128) || null,
  });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row?.user_open_id) throw new Error("SESSION_REFRESH_INVALID");
  input.res.cookie(getSessionCookieName(input.req), accessToken, { ...getSessionCookieOptions(input.req), maxAge: ACCESS_TTL_MS });
  setRefreshCookie(input.req, input.res, refreshToken);
  return { success: true as const, userOpenId: String(row.user_open_id), accessToken, refreshToken, accessExpiresInSeconds: ACCESS_TTL_MS / 1000, refreshExpiresInSeconds: REFRESH_TTL_MS / 1000 };
}

export async function revokeManagedAccessToken(token: string | undefined) {
  if (!token) return;
  await getSupabase().from("user_sessions").update({ revoked_at: new Date().toISOString() }).eq("access_token_hash", hashToken(token)).is("revoked_at", null);
}

export async function revokeAllManagedSessions(userOpenId: string) {
  await getSupabase().from("user_sessions").update({ revoked_at: new Date().toISOString() }).eq("user_open_id", userOpenId).is("revoked_at", null);
}
