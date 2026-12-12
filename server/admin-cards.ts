import { getSupabase } from "./supabase";
import { safeSearch } from "./postgrest";

type Row = Record<string, any>;
function encode(id: number) { return Buffer.from(String(id), "utf8").toString("base64url"); }
function decode(value?: string) { if (!value) return undefined; try { const id = Number(Buffer.from(value, "base64url").toString("utf8")); return Number.isInteger(id) && id > 0 ? id : undefined; } catch { return undefined; } }
function mapCard(row: Row, user?: Row | null) { return { id: Number(row.id), userId: Number(row.user_id), userName: user?.name ?? null, userEmail: user?.email ?? null, provider: row.provider, product: row.product, status: row.status, last4: row.last4, balanceXaf: row.balance_xaf, currency: row.currency, createdAt: new Date(row.created_at), updatedAt: new Date(row.updated_at) }; }
function mapTransaction(row: Row) { return { id: Number(row.id), operator: row.operator, amountXaf: row.amount_xaf, feeXaf: row.fee_xaf, totalXaf: row.total_xaf, status: row.status, providerTransactionId: row.provider_transaction_id, createdAt: new Date(row.created_at), completedAt: row.completed_at ? new Date(row.completed_at) : null }; }
function mapAudit(row: Row) { return { id: Number(row.id), adminUserId: Number(row.admin_user_id), action: row.action, resourceType: row.resource_type, resourceId: row.resource_id, reason: row.reason, createdAt: new Date(row.created_at) }; }

const cardFields = "id,user_id,provider,product,status,last4,balance_xaf,currency,created_at,updated_at,provider_card_id";
export async function listAdminCards(input: { search?: string; status?: "active" | "frozen" | "suspended" | "revoked"; provider?: string; userId?: number; cursor?: string; limit: number }) {
  const supabase = getSupabase();
  const cursor = decode(input.cursor); if (input.cursor && !cursor) throw new Error("CARD_CURSOR_INVALID");
  let userIds: number[] | undefined;
  const search = safeSearch(input.search);
  if (search) {
    const { data: matchedUsers, error: userError } = await supabase.from("users").select("id").or(`name.ilike.%${search}%,email.ilike.%${search}%,open_id.ilike.%${search}%`);
    if (userError) throw new Error("DATABASE_UNAVAILABLE");
    userIds = (matchedUsers ?? []).map((user) => Number(user.id));
  }
  let query = supabase.from("virtual_cards").select(cardFields).order("id", { ascending: false }).limit(input.limit + 1);
  if (input.status) query = query.eq("status", input.status);
  if (input.provider?.trim()) query = query.eq("provider", input.provider.trim().slice(0, 80));
  if (input.userId) query = query.eq("user_id", input.userId);
  if (cursor) query = query.lt("id", cursor);
  if (search) {
    const cardOr = `last4.ilike.%${search}%,provider_card_id.ilike.%${search}%${/^\d+$/.test(search) ? `,id.eq.${search}` : ""}`;
    query = userIds?.length ? query.or(`${cardOr},user_id.in.(${userIds.join(",")})`) : query.or(cardOr);
  }
  const { data, error } = await query; if (error) throw new Error("DATABASE_UNAVAILABLE");
  const rows = (data ?? []) as Row[];
  const ids = [...new Set(rows.map((row) => Number(row.user_id)))];
  const { data: users, error: usersError } = ids.length ? await supabase.from("users").select("id,name,email").in("id", ids) : { data: [], error: null };
  if (usersError) throw new Error("DATABASE_UNAVAILABLE");
  const byId = new Map((users ?? []).map((user) => [Number(user.id), user as Row]));
  const page = rows.slice(0, input.limit); const last = page[page.length - 1];
  return { items: page.map((row) => mapCard(row, byId.get(Number(row.user_id)))), nextCursor: rows.length > input.limit && last ? encode(Number(last.id)) : null };
}

export async function getAdminCardDetail(cardId: number, adminUserId: number) {
  const supabase = getSupabase();
  const { data: card, error } = await supabase.from("virtual_cards").select(cardFields).eq("id", cardId).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE"); if (!card) return undefined;
  const [userResult, transactionResult, auditResult] = await Promise.all([
    supabase.from("users").select("id,name,email").eq("id", card.user_id).limit(1).maybeSingle(),
    supabase.from("card_transactions").select("id,operator,amount_xaf,fee_xaf,total_xaf,status,provider_transaction_id,created_at,completed_at").eq("virtual_card_id", cardId).order("created_at", { ascending: false }).limit(30),
    supabase.from("admin_audit_logs").select("*").eq("resource_type", "virtual_card").eq("resource_id", String(cardId)).order("created_at", { ascending: false }).limit(20),
  ]);
  if (userResult.error || transactionResult.error || auditResult.error) throw new Error("DATABASE_UNAVAILABLE");
  const { error: auditInsertError } = await supabase.from("admin_audit_logs").insert({ admin_user_id: adminUserId, action: "virtual_card.viewed", resource_type: "virtual_card", resource_id: String(cardId) });
  if (auditInsertError) throw new Error("DATABASE_UNAVAILABLE");
  return { card: { ...mapCard(card, userResult.data as Row | null), providerReferenceMasked: `••••${String(card.provider_card_id).slice(-8)}` }, transactions: (transactionResult.data ?? []).map(mapTransaction), audit: (auditResult.data ?? []).map(mapAudit) };
}
