import { and, desc, eq, like, lt, or, sql } from "drizzle-orm";
import { adminAuditLogs, kycSubmissions, users } from "../drizzle/schema";
import { getDb } from "./db";

function encode(id: number) { return Buffer.from(String(id), "utf8").toString("base64url"); }
function decode(value?: string) { if (!value) return undefined; try { const id = Number(Buffer.from(value, "base64url").toString("utf8")); return Number.isInteger(id) && id > 0 ? id : undefined; } catch { return undefined; } }

export async function listAdminUsers(input: { search?: string; status?: "active" | "blocked"; role?: "user" | "admin"; cursor?: string; limit: number }) {
  const db = await getDb(); if (!db) return { items: [], nextCursor: null as string | null };
  const conditions = [];
  if (input.status) conditions.push(eq(users.status, input.status));
  if (input.role) conditions.push(eq(users.role, input.role));
  const search = input.search?.trim();
  if (search) { const term = `%${search.slice(0, 120)}%`; conditions.push(or(like(users.name, term), like(users.email, term), like(users.openId, term), sql`CAST(${users.id} AS CHAR) LIKE ${term}`)); }
  const cursor = decode(input.cursor); if (input.cursor && !cursor) throw new Error("USER_CURSOR_INVALID");
  if (cursor) conditions.push(lt(users.id, cursor));
  const rows = await db.select().from(users).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(users.id)).limit(input.limit + 1);
  const page = rows.slice(0, input.limit); const last = page[page.length - 1];
  return { items: page.map(({ openId: _openId, ...user }) => user), nextCursor: rows.length > input.limit && last ? encode(last.id) : null };
}

export async function getAdminUserDetail(userId: number, adminUserId: number) {
  const db = await getDb(); if (!db) return undefined;
  const user = (await db.select({ id: users.id, name: users.name, email: users.email, loginMethod: users.loginMethod, role: users.role, status: users.status, createdAt: users.createdAt, updatedAt: users.updatedAt, lastSignedIn: users.lastSignedIn }).from(users).where(eq(users.id, userId)).limit(1))[0];
  if (!user) return undefined;
  const [kyc, audit] = await Promise.all([
    db.select().from(kycSubmissions).where(eq(kycSubmissions.userId, userId)).orderBy(desc(kycSubmissions.submittedAt)).limit(5),
    db.select().from(adminAuditLogs).where(and(eq(adminAuditLogs.resourceType, "user"), eq(adminAuditLogs.resourceId, String(userId)))).orderBy(desc(adminAuditLogs.createdAt)).limit(20),
  ]);
  await db.insert(adminAuditLogs).values({ adminUserId, action: "user.viewed", resourceType: "user", resourceId: String(userId) });
  return { user, kyc, audit };
}
