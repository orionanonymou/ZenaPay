import { CardTransaction, InsertCardTransaction, InsertVirtualCard, VirtualCard } from "../drizzle/schema";
import { getSupabase } from "./supabase";

type Row = Record<string, any>;
function mapCard(row: Row): VirtualCard { return { id: Number(row.id), userId: Number(row.user_id), creationRequestId: row.creation_request_id, provider: row.provider, providerCardId: row.provider_card_id, product: row.product, cardPlanId: row.card_plan_id == null ? null : Number(row.card_plan_id), status: row.status, last4: row.last4, expiryMonth: row.expiry_month, expiryYear: row.expiry_year, balanceXaf: row.balance_xaf, currency: row.currency, createdAt: new Date(row.created_at), updatedAt: new Date(row.updated_at), frozenAt: row.frozen_at ? new Date(row.frozen_at) : null, revokedAt: row.revoked_at ? new Date(row.revoked_at) : null } as VirtualCard; }
function mapTransaction(row: Row): CardTransaction { return { id: Number(row.id), userId: Number(row.user_id), virtualCardId: Number(row.virtual_card_id), type: row.type, idempotencyKey: row.idempotency_key, providerTransactionId: row.provider_transaction_id, operator: row.operator, amountXaf: row.amount_xaf, feeXaf: row.fee_xaf, totalXaf: row.total_xaf, status: row.status, failureCode: row.failure_code, createdAt: new Date(row.created_at), updatedAt: new Date(row.updated_at), completedAt: row.completed_at ? new Date(row.completed_at) : null } as CardTransaction; }
const cardFields = "id,user_id,creation_request_id,provider,provider_card_id,product,card_plan_id,status,last4,expiry_month,expiry_year,balance_xaf,currency,created_at,updated_at,frozen_at,revoked_at";
const transactionFields = "id,user_id,virtual_card_id,type,idempotency_key,provider_transaction_id,operator,amount_xaf,fee_xaf,total_xaf,status,failure_code,created_at,updated_at,completed_at";

export async function getVirtualCardByCreationRequest(userId: number, creationRequestId: string) { const { data, error } = await getSupabase().from("virtual_cards").select(cardFields).eq("user_id", userId).eq("creation_request_id", creationRequestId).limit(1).maybeSingle(); if (error) throw new Error("DATABASE_UNAVAILABLE"); return data ? mapCard(data) : undefined; }
export async function getVirtualCardByProviderId(provider: string, providerCardId: string) { const { data, error } = await getSupabase().from("virtual_cards").select(cardFields).eq("provider", provider).eq("provider_card_id", providerCardId).limit(1).maybeSingle(); if (error) throw new Error("DATABASE_UNAVAILABLE"); return data ? mapCard(data) : undefined; }
export async function getUserVirtualCardByProviderId(userId: number, provider: string, providerCardId: string) { const { data, error } = await getSupabase().from("virtual_cards").select(cardFields).eq("user_id", userId).eq("provider", provider).eq("provider_card_id", providerCardId).limit(1).maybeSingle(); if (error) throw new Error("DATABASE_UNAVAILABLE"); return data ? mapCard(data) : undefined; }

export async function insertVirtualCard(input: InsertVirtualCard & { cardPlanId?: number }): Promise<VirtualCard> {
  const payload = { user_id: input.userId, creation_request_id: input.creationRequestId ?? null, provider: input.provider, provider_card_id: input.providerCardId, product: input.product, card_plan_id: input.cardPlanId ?? null, status: input.status ?? "active", last4: input.last4, expiry_month: input.expiryMonth ?? null, expiry_year: input.expiryYear ?? null, balance_xaf: input.balanceXaf ?? 0, currency: input.currency ?? "XAF", frozen_at: input.frozenAt?.toISOString() ?? null, revoked_at: input.revokedAt?.toISOString() ?? null };
  const { data, error } = await getSupabase().from("virtual_cards").insert(payload).select(cardFields).single();
  if (error) {
    const existing = input.creationRequestId ? await getVirtualCardByCreationRequest(input.userId, input.creationRequestId) : await getVirtualCardByProviderId(input.provider, input.providerCardId);
    if (existing) return existing;
    throw new Error("DATABASE_UNAVAILABLE");
  }
  return mapCard(data);
}
export async function listUserVirtualCards(userId: number) { const { data, error } = await getSupabase().from("virtual_cards").select(cardFields).eq("user_id", userId).order("created_at", { ascending: false }); if (error) throw new Error("DATABASE_UNAVAILABLE"); return (data ?? []).map(mapCard); }
export async function getUserVirtualCard(userId: number, cardId: number) { const { data, error } = await getSupabase().from("virtual_cards").select(cardFields).eq("id", cardId).eq("user_id", userId).limit(1).maybeSingle(); if (error) throw new Error("DATABASE_UNAVAILABLE"); return data ? mapCard(data) : undefined; }
export async function setUserVirtualCardStatus(userId: number, cardId: number, status: "active" | "frozen") { const now = new Date().toISOString(); const { data, error } = await getSupabase().from("virtual_cards").update({ status, frozen_at: status === "frozen" ? now : null, updated_at: now }).eq("id", cardId).eq("user_id", userId).in("status", ["active", "frozen"]).select(cardFields).single(); if (error || !data) throw new Error(error?.code === "PGRST116" ? "CARD_NOT_FOUND" : "DATABASE_UNAVAILABLE"); return mapCard(data); }
export async function getCardTransactionByIdempotency(userId: number, idempotencyKey: string) { const { data, error } = await getSupabase().from("card_transactions").select(transactionFields).eq("user_id", userId).eq("idempotency_key", idempotencyKey).limit(1).maybeSingle(); if (error) throw new Error("DATABASE_UNAVAILABLE"); return data ? mapTransaction(data) : undefined; }

export async function insertCardTransaction(input: InsertCardTransaction): Promise<CardTransaction> {
  const payload = { user_id: input.userId, virtual_card_id: input.virtualCardId, type: input.type, idempotency_key: input.idempotencyKey, provider_transaction_id: input.providerTransactionId ?? null, operator: input.operator, amount_xaf: input.amountXaf, fee_xaf: input.feeXaf, total_xaf: input.totalXaf, status: input.status ?? "pending", failure_code: input.failureCode ?? null, completed_at: input.completedAt?.toISOString() ?? null };
  const { data, error } = await getSupabase().from("card_transactions").insert(payload).select(transactionFields).single();
  if (error) {
    const existing = await getCardTransactionByIdempotency(input.userId, input.idempotencyKey);
    if (existing) return existing;
    if (input.providerTransactionId) { const { data: providerRow } = await getSupabase().from("card_transactions").select(transactionFields).eq("provider_transaction_id", input.providerTransactionId).limit(1).maybeSingle(); if (providerRow) return mapTransaction(providerRow); }
    throw new Error("DATABASE_UNAVAILABLE");
  }
  return mapTransaction(data);
}
export async function listUserCardTransactions(userId: number, virtualCardId?: number) { let query = getSupabase().from("card_transactions").select(transactionFields).eq("user_id", userId).order("created_at", { ascending: false }); if (virtualCardId) query = query.eq("virtual_card_id", virtualCardId); const { data, error } = await query; if (error) throw new Error("DATABASE_UNAVAILABLE"); return (data ?? []).map(mapTransaction); }
