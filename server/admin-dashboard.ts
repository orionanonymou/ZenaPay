import { getSupabase } from "./supabase";

type Row = Record<string, any>;
function startOfToday() { const date = new Date(); date.setHours(0, 0, 0, 0); return date.toISOString(); }
async function count(table: string, filters: Array<[string, string, unknown]> = []) { let query: any = getSupabase().from(table).select("id", { count: "exact", head: true }); for (const [operator, column, value] of filters) query = query[operator](column, value); const result = await query; if (result.error) throw new Error("DATABASE_UNAVAILABLE"); return result.count ?? 0; }

export async function getAdminDashboardSummary() {
  const [users, pending, approved, rejected, today, cards, transactions, pendingTransactions] = await Promise.all([
    count("users", [["eq", "role", "user"]]), count("kyc_submissions", [["eq", "status", "pending"]]), count("kyc_submissions", [["eq", "status", "approved"]]), count("kyc_submissions", [["eq", "status", "rejected"]]), count("kyc_submissions", [["gte", "submitted_at", startOfToday()]]), count("virtual_cards"), count("card_transactions"), count("card_transactions", [["eq", "status", "pending"]]),
  ]);
  const totalKyc = pending + approved + rejected;
  return { available: true as const, users, kyc: { pending, approved, rejected, total: totalKyc }, submissionsToday: today, cards: { total: cards }, transactions: { total: transactions, pending: pendingTransactions } };
}
export async function getAdminDashboardActivity() {
  const { data, error } = await getSupabase().from("kyc_audit_logs").select("id,action,reason,created_at,submission_id,admin_user_id").order("created_at", { ascending: false }).limit(12);
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  const rows = (data ?? []) as Row[]; const ids = [...new Set(rows.map((row) => Number(row.admin_user_id)))];
  const { data: admins, error: adminError } = ids.length ? await getSupabase().from("users").select("id,name,email").in("id", ids) : { data: [], error: null }; if (adminError) throw new Error("DATABASE_UNAVAILABLE");
  const byId = new Map((admins ?? []).map((admin) => [Number(admin.id), admin]));
  return rows.map((row) => ({ id: Number(row.id), action: row.action, reason: row.reason, createdAt: new Date(row.created_at), submissionId: Number(row.submission_id), admin: byId.get(Number(row.admin_user_id)) ?? null }));
}
