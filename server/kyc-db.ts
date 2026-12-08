import { and, desc, eq, lt, like, or, sql } from "drizzle-orm";
import { getDb } from "./db";
import { kycAuditLogs, kycSubmissions, users } from "../drizzle/schema";

export async function getLatestKyc(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(kycSubmissions).where(eq(kycSubmissions.userId, userId)).orderBy(desc(kycSubmissions.submittedAt)).limit(1);
  return rows[0];
}

export async function getKycSubmission(submissionId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(kycSubmissions).where(eq(kycSubmissions.id, submissionId)).limit(1);
  return rows[0];
}

export async function createKycSubmission(input: { userId: number; documentType: "cni" | "passport" | "driving_license"; idDocumentKey: string; selfieKey: string; idDocumentSha256: string; selfieSha256: string }) {
  const db = await getDb();
  if (!db) return { id: 0, ...input, status: "pending" as const };
  const rows = await db.insert(kycSubmissions).values({ ...input, status: "pending" });
  return { id: Number(rows[0].insertId), ...input, status: "pending" as const };
}

type KycCursor = { submittedAt: string; id: number };

function encodeCursor(cursor: KycCursor) {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

function decodeCursor(cursor?: string | null): KycCursor | undefined {
  if (!cursor) return undefined;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")) as Partial<KycCursor>;
    if (typeof parsed.submittedAt !== "string" || typeof parsed.id !== "number" || !Number.isInteger(parsed.id) || parsed.id < 1) return undefined;
    const date = new Date(parsed.submittedAt);
    return Number.isNaN(date.getTime()) ? undefined : { submittedAt: date.toISOString(), id: parsed.id };
  } catch {
    return undefined;
  }
}

export async function listAdminKyc(input: { status?: "pending" | "approved" | "rejected"; documentType?: "cni" | "passport" | "driving_license"; search?: string; cursor?: string; limit: number }) {
  const db = await getDb();
  if (!db) return { items: [], nextCursor: null as string | null };
  const conditions = [];
  if (input.status) conditions.push(eq(kycSubmissions.status, input.status));
  if (input.documentType) conditions.push(eq(kycSubmissions.documentType, input.documentType));
  const search = input.search?.trim();
  if (search) {
    const term = `%${search.slice(0, 120)}%`;
    conditions.push(or(like(users.name, term), like(users.email, term), like(users.openId, term), sql`CAST(${users.id} AS CHAR) LIKE ${term}`));
  }
  const cursor = decodeCursor(input.cursor);
  if (input.cursor && !cursor) throw new Error("KYC_CURSOR_INVALID");
  if (cursor) {
    const cursorDate = new Date(cursor.submittedAt);
    conditions.push(or(lt(kycSubmissions.submittedAt, cursorDate), and(eq(kycSubmissions.submittedAt, cursorDate), lt(kycSubmissions.id, cursor.id))));
  }
  const rows = await db.select({ submission: kycSubmissions, user: { id: users.id, name: users.name, email: users.email, openId: users.openId } }).from(kycSubmissions).leftJoin(users, eq(kycSubmissions.userId, users.id)).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(kycSubmissions.submittedAt), desc(kycSubmissions.id)).limit(input.limit + 1);
  const hasNext = rows.length > input.limit;
  const page = rows.slice(0, input.limit);
  const last = page[page.length - 1];
  return { items: page, nextCursor: hasNext && last ? encodeCursor({ submittedAt: last.submission.submittedAt.toISOString(), id: last.submission.id }) : null };
}

export async function getAdminKycDetail(submissionId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select({ submission: kycSubmissions, user: { id: users.id, name: users.name, email: users.email, openId: users.openId } }).from(kycSubmissions).leftJoin(users, eq(kycSubmissions.userId, users.id)).where(eq(kycSubmissions.id, submissionId)).limit(1);
  return rows[0];
}

export async function listKycAudit(submissionId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(kycAuditLogs).where(eq(kycAuditLogs.submissionId, submissionId)).orderBy(desc(kycAuditLogs.createdAt)).limit(50);
}

export async function listPendingKyc() {
  const result = await listAdminKyc({ status: "pending", limit: 50 });
  return result.items.map((item) => item.submission);
}

export async function reviewKyc(input: { submissionId: number; adminUserId: number; status: "approved" | "rejected"; reason?: string }) {
  const db = await getDb();
  if (!db) return undefined;
  return db.transaction(async (tx) => {
    const rows = await tx.select({ userId: kycSubmissions.userId, status: kycSubmissions.status }).from(kycSubmissions).where(eq(kycSubmissions.id, input.submissionId)).limit(1);
    const submission = rows[0];
    if (!submission || submission.status !== "pending") return undefined;
    const result = await tx.update(kycSubmissions).set({ status: input.status, rejectionReason: input.status === "rejected" ? input.reason : null, reviewedAt: new Date(), reviewedBy: input.adminUserId }).where(and(eq(kycSubmissions.id, input.submissionId), eq(kycSubmissions.status, "pending")));
    if (!result[0] || result[0].affectedRows !== 1) return undefined;
    await tx.insert(kycAuditLogs).values({ submissionId: input.submissionId, adminUserId: input.adminUserId, action: input.status, reason: input.reason });
    return submission.userId;
  });
}

export async function addKycViewAudit(submissionId: number, adminUserId: number) {
  const db = await getDb();
  if (db) await db.insert(kycAuditLogs).values({ submissionId, adminUserId, action: "viewed_document" });
}
