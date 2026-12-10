import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";
import { getSupabase } from "./supabase";

let _db: ReturnType<typeof drizzle> | null = null;

/** Compatibilité temporaire pour les modules non encore migrés ; les nouveaux flux utilisent Supabase. */
export async function getDb() {
  if (!_db && ENV.databaseUrl) {
    try { _db = drizzle(ENV.databaseUrl); } catch { console.warn("[Database] Failed to connect"); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const role = user.role ?? (user.openId === ENV.ownerOpenId ? "admin" : "user");
  const payload = {
    open_id: user.openId,
    phone: user.phone ?? null,
    name: user.name ?? null,
    email: user.email ?? null,
    login_method: user.loginMethod ?? null,
    role,
    last_signed_in: (user.lastSignedIn ?? new Date()).toISOString(),
    updated_at: new Date().toISOString(),
  };
  const { error } = await getSupabase().from("users").upsert(payload, { onConflict: "open_id" });
  if (error) {
    console.error("[Supabase] Failed to upsert user");
    throw new Error("DATABASE_UNAVAILABLE");
  }
}

export async function getUserByOpenId(openId: string) {
  const { data, error } = await getSupabase().from("users").select("id,open_id,phone,name,email,login_method,role,status,preferred_locale,created_at,updated_at,last_signed_in").eq("open_id", openId).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  if (!data) return undefined;
  return {
    id: data.id,
    openId: data.open_id,
    phone: data.phone,
    name: data.name,
    email: data.email,
    loginMethod: data.login_method,
    role: data.role,
    status: data.status,
    preferredLocale: data.preferred_locale === "ar" ? "ar" : "fr",
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at),
    lastSignedIn: new Date(data.last_signed_in),
  };
}

export async function acceptTerms(userId: number) {
  const acceptedAt = new Date().toISOString();
  const { error } = await getSupabase().from("users").update({ terms_accepted_at: acceptedAt, updated_at: acceptedAt }).eq("id", userId);
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return { accepted: true as const, acceptedAt };
}

export async function updateUserProfile(userId: number, input: { name: string; email?: string; avatarKey?: string }) {
  const payload = { name: input.name.trim(), ...(input.email !== undefined ? { email: input.email.trim() || null } : {}), ...(input.avatarKey !== undefined ? { avatar_key: input.avatarKey } : {}), updated_at: new Date().toISOString() };
  const { data, error } = await getSupabase().from("users").update(payload).eq("id", userId).select("id,name,email,phone,avatar_key").single();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return { id: Number(data.id), name: data.name, email: data.email, phone: data.phone, avatarKey: data.avatar_key };
}

export async function updateUserPreferredLocale(userId: number, locale: "fr" | "ar") {
  const { error } = await getSupabase().from("users").update({ preferred_locale: locale, updated_at: new Date().toISOString() }).eq("id", userId);
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return { locale };
}

/** TODO: migrer les repositories KYC, cartes et admin vers Supabase, puis supprimer mysql2/Drizzle. */
export async function legacyGetDbUser(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  return (await db.select().from(users).where(eq(users.openId, openId)).limit(1))[0];
}
