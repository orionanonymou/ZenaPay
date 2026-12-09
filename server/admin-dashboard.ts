import { count, desc, eq, gte } from "drizzle-orm";

import { cardTransactions, kycAuditLogs, kycSubmissions, users, virtualCards } from "../drizzle/schema";
import { getDb } from "./db";

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export async function getAdminDashboardSummary() {
  const db = await getDb();
  if (!db) return { available: false as const, users: 0, kyc: { pending: 0, approved: 0, rejected: 0, total: 0 }, cards: null, transactions: null };
  const [userCount, kycByStatus, todaySubmissions, cardCount, transactionCount, pendingTransactionCount] = await Promise.all([
    db.select({ value: count() }).from(users).where(eq(users.role, "user")),
    db.select({ status: kycSubmissions.status, value: count() }).from(kycSubmissions).groupBy(kycSubmissions.status),
    db.select({ value: count() }).from(kycSubmissions).where(gte(kycSubmissions.submittedAt, startOfToday())),
    db.select({ value: count() }).from(virtualCards),
    db.select({ value: count() }).from(cardTransactions),
    db.select({ value: count() }).from(cardTransactions).where(eq(cardTransactions.status, "pending")),
  ]);
  const kyc = { pending: 0, approved: 0, rejected: 0, total: 0 };
  for (const row of kycByStatus) { kyc[row.status] = Number(row.value); kyc.total += Number(row.value); }
  return { available: true as const, users: Number(userCount[0]?.value ?? 0), kyc, submissionsToday: Number(todaySubmissions[0]?.value ?? 0), cards: { total: Number(cardCount[0]?.value ?? 0) }, transactions: { total: Number(transactionCount[0]?.value ?? 0), pending: Number(pendingTransactionCount[0]?.value ?? 0) } };
}

export async function getAdminDashboardActivity() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ id: kycAuditLogs.id, action: kycAuditLogs.action, reason: kycAuditLogs.reason, createdAt: kycAuditLogs.createdAt, submissionId: kycAuditLogs.submissionId, admin: { id: users.id, name: users.name, email: users.email } }).from(kycAuditLogs).leftJoin(users, eq(kycAuditLogs.adminUserId, users.id)).orderBy(desc(kycAuditLogs.createdAt)).limit(12);
}
