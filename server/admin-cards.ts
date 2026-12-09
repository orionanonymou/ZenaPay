import { and, desc, eq, like, lt, or, sql } from "drizzle-orm";
import { adminAuditLogs, cardTransactions, users, virtualCards } from "../drizzle/schema";
import { getDb } from "./db";

function encode(id: number) { return Buffer.from(String(id), "utf8").toString("base64url"); }
function decode(value?: string) { if (!value) return undefined; try { const id = Number(Buffer.from(value, "base64url").toString("utf8")); return Number.isInteger(id) && id > 0 ? id : undefined; } catch { return undefined; } }
const cardProjection = {
  id: virtualCards.id,
  userId: virtualCards.userId,
  userName: users.name,
  userEmail: users.email,
  provider: virtualCards.provider,
  product: virtualCards.product,
  status: virtualCards.status,
  last4: virtualCards.last4,
  balanceXaf: virtualCards.balanceXaf,
  currency: virtualCards.currency,
  createdAt: virtualCards.createdAt,
  updatedAt: virtualCards.updatedAt,
};

export async function listAdminCards(input: { search?: string; status?: "active" | "frozen" | "suspended" | "revoked"; provider?: string; userId?: number; cursor?: string; limit: number }) {
  const db = await getDb();
  if (!db) return { items: [], nextCursor: null as string | null };
  const conditions = [];
  if (input.status) conditions.push(eq(virtualCards.status, input.status));
  if (input.provider?.trim()) conditions.push(eq(virtualCards.provider, input.provider.trim().slice(0, 80)));
  if (input.userId) conditions.push(eq(virtualCards.userId, input.userId));
  const search = input.search?.trim();
  if (search) { const term = `%${search.slice(0, 120)}%`; conditions.push(or(like(virtualCards.last4, term), like(virtualCards.providerCardId, term), like(users.name, term), like(users.email, term), sql`CAST(${virtualCards.id} AS CHAR) LIKE ${term}`)); }
  const cursor = decode(input.cursor);
  if (input.cursor && !cursor) throw new Error("CARD_CURSOR_INVALID");
  if (cursor) conditions.push(lt(virtualCards.id, cursor));
  const rows = await db.select(cardProjection).from(virtualCards).leftJoin(users, eq(virtualCards.userId, users.id)).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(virtualCards.id)).limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page[page.length - 1];
  return { items: page, nextCursor: rows.length > input.limit && last ? encode(last.id) : null };
}

export async function getAdminCardDetail(cardId: number, adminUserId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const card = (await db.select({ ...cardProjection, providerReferenceMasked: sql<string>`CONCAT('••••', RIGHT(${virtualCards.providerCardId}, 8))` }).from(virtualCards).leftJoin(users, eq(virtualCards.userId, users.id)).where(eq(virtualCards.id, cardId)).limit(1))[0];
  if (!card) return undefined;
  const [transactions, audit] = await Promise.all([
    db.select({ id: cardTransactions.id, operator: cardTransactions.operator, amountXaf: cardTransactions.amountXaf, feeXaf: cardTransactions.feeXaf, totalXaf: cardTransactions.totalXaf, status: cardTransactions.status, providerTransactionId: cardTransactions.providerTransactionId, createdAt: cardTransactions.createdAt, completedAt: cardTransactions.completedAt }).from(cardTransactions).where(eq(cardTransactions.virtualCardId, cardId)).orderBy(desc(cardTransactions.createdAt)).limit(30),
    db.select().from(adminAuditLogs).where(and(eq(adminAuditLogs.resourceType, "virtual_card"), eq(adminAuditLogs.resourceId, String(cardId)))).orderBy(desc(adminAuditLogs.createdAt)).limit(20),
  ]);
  await db.insert(adminAuditLogs).values({ adminUserId, action: "virtual_card.viewed", resourceType: "virtual_card", resourceId: String(cardId) });
  return { card, transactions, audit };
}
