import { getSupabase } from "./supabase";
import { recordSecurityAudit } from "./security-audit";

export const CARD_DAILY_TOPUP_LIMIT_XAF = 1_000_000;
export const CARD_MONTHLY_TOPUP_LIMIT_XAF = 10_000_000;
const FAILED_TOPUPS_HOUR_LIMIT = 5;
const MONTH_WINDOW_MS = 31 * 24 * 60 * 60 * 1000;

export async function assertTopUpRiskLimits(input: { userId: number; virtualCardId: number; amountXaf: number; requestIp?: string; deviceId?: string }) {
  const now = Date.now();
  const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now - MONTH_WINDOW_MS);
  const hourStart = new Date(now - 60 * 60 * 1000);
  const { data, error } = await getSupabase().from("card_transactions").select("amount_xaf,status,created_at").eq("user_id", input.userId).eq("virtual_card_id", input.virtualCardId).gte("created_at", monthStart.toISOString()).order("created_at", { ascending: false }).limit(1000);
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  const rows = data ?? [];
  const billable = rows.filter((row) => row.status !== "failed");
  const dailyTotal = billable.filter((row) => new Date(row.created_at).getTime() >= dayStart.getTime()).reduce((sum, row) => sum + Number(row.amount_xaf), 0);
  const monthlyTotal = billable.reduce((sum, row) => sum + Number(row.amount_xaf), 0);
  const failedLastHour = rows.filter((row) => row.status === "failed" && new Date(row.created_at).getTime() >= hourStart.getTime()).length;
  if (failedLastHour >= FAILED_TOPUPS_HOUR_LIMIT) {
    await recordSecurityAudit({ eventType: "card.topup.card_testing_blocked", userId: input.userId, requestIp: input.requestIp, deviceId: input.deviceId, status: "blocked", metadata: { virtualCardId: input.virtualCardId, failedLastHour } });
    throw new Error("CARD_TESTING_BLOCKED");
  }
  if (dailyTotal + input.amountXaf > CARD_DAILY_TOPUP_LIMIT_XAF) {
    await recordSecurityAudit({ eventType: "card.topup.daily_limit", userId: input.userId, requestIp: input.requestIp, deviceId: input.deviceId, status: "blocked", metadata: { virtualCardId: input.virtualCardId, dailyTotal, requested: input.amountXaf, limit: CARD_DAILY_TOPUP_LIMIT_XAF } });
    throw new Error("CARD_DAILY_LIMIT_REACHED");
  }
  if (monthlyTotal + input.amountXaf > CARD_MONTHLY_TOPUP_LIMIT_XAF) {
    await recordSecurityAudit({ eventType: "card.topup.monthly_limit", userId: input.userId, requestIp: input.requestIp, deviceId: input.deviceId, status: "blocked", metadata: { virtualCardId: input.virtualCardId, monthlyTotal, requested: input.amountXaf, limit: CARD_MONTHLY_TOPUP_LIMIT_XAF } });
    throw new Error("CARD_MONTHLY_LIMIT_REACHED");
  }
}
