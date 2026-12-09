import { and, desc, eq } from "drizzle-orm";
import { CardTransaction, InsertCardTransaction, InsertVirtualCard, VirtualCard, cardTransactions, virtualCards } from "../drizzle/schema";
import { getDb } from "./db";

export async function getVirtualCardByCreationRequest(userId: number, creationRequestId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(virtualCards).where(and(eq(virtualCards.userId, userId), eq(virtualCards.creationRequestId, creationRequestId))).limit(1);
  return rows[0];
}

export async function getVirtualCardByProviderId(provider: string, providerCardId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(virtualCards).where(and(eq(virtualCards.provider, provider), eq(virtualCards.providerCardId, providerCardId))).limit(1);
  return rows[0];
}

export async function getUserVirtualCardByProviderId(userId: number, provider: string, providerCardId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(virtualCards).where(and(eq(virtualCards.userId, userId), eq(virtualCards.provider, provider), eq(virtualCards.providerCardId, providerCardId))).limit(1);
  return rows[0];
}

export async function insertVirtualCard(input: InsertVirtualCard): Promise<VirtualCard> {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");

  try {
    await db.insert(virtualCards).values(input);
  } catch (error) {
    // Une requête répétée ou une course concurrente doit retourner la carte déjà créée.
    if (input.creationRequestId) {
      const existing = await getVirtualCardByCreationRequest(input.userId, input.creationRequestId);
      if (existing) return existing;
    }
    const providerExisting = await getVirtualCardByProviderId(input.provider, input.providerCardId);
    if (providerExisting) return providerExisting;
    throw error;
  }

  const created = input.creationRequestId
    ? await getVirtualCardByCreationRequest(input.userId, input.creationRequestId)
    : await getVirtualCardByProviderId(input.provider, input.providerCardId);
  if (!created) throw new Error("VIRTUAL_CARD_INSERT_NOT_FOUND");
  return created;
}

export async function listUserVirtualCards(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(virtualCards).where(eq(virtualCards.userId, userId)).orderBy(desc(virtualCards.createdAt));
}

export async function getUserVirtualCard(userId: number, cardId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(virtualCards).where(and(eq(virtualCards.id, cardId), eq(virtualCards.userId, userId))).limit(1);
  return rows[0];
}

export async function getCardTransactionByIdempotency(userId: number, idempotencyKey: string) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(cardTransactions).where(and(eq(cardTransactions.userId, userId), eq(cardTransactions.idempotencyKey, idempotencyKey))).limit(1);
  return rows[0];
}

export async function insertCardTransaction(input: InsertCardTransaction): Promise<CardTransaction> {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  try {
    await db.insert(cardTransactions).values(input);
  } catch (error) {
    const existing = await getCardTransactionByIdempotency(input.userId, input.idempotencyKey);
    if (existing) return existing;
    if (input.providerTransactionId) {
      const rows = await db.select().from(cardTransactions).where(eq(cardTransactions.providerTransactionId, input.providerTransactionId)).limit(1);
      if (rows[0]) return rows[0];
    }
    throw error;
  }
  const created = await getCardTransactionByIdempotency(input.userId, input.idempotencyKey);
  if (!created) throw new Error("CARD_TRANSACTION_INSERT_NOT_FOUND");
  return created;
}

export async function listUserCardTransactions(userId: number, virtualCardId?: number) {
  const db = await getDb();
  if (!db) return [];
  const condition = virtualCardId
    ? and(eq(cardTransactions.userId, userId), eq(cardTransactions.virtualCardId, virtualCardId))
    : eq(cardTransactions.userId, userId);
  return db.select().from(cardTransactions).where(condition).orderBy(desc(cardTransactions.createdAt));
}
