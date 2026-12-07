import { index, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const kycSubmissions = mysqlTable("kyc_submissions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  documentType: mysqlEnum("documentType", ["cni", "passport", "driving_license"]).notNull(),
  idDocumentKey: varchar("idDocumentKey", { length: 512 }).notNull(),
  selfieKey: varchar("selfieKey", { length: 512 }).notNull(),
  idDocumentSha256: varchar("idDocumentSha256", { length: 64 }),
  selfieSha256: varchar("selfieSha256", { length: 64 }),
  rejectionReason: text("rejectionReason"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  reviewedAt: timestamp("reviewedAt"),
  reviewedBy: int("reviewedBy"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userSubmittedIdx: index("kyc_submissions_user_submitted_idx").on(table.userId, table.submittedAt),
  statusSubmittedIdx: index("kyc_submissions_status_submitted_idx").on(table.status, table.submittedAt),
}));

export const kycAuditLogs = mysqlTable("kyc_audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  submissionId: int("submissionId").notNull(),
  adminUserId: int("adminUserId").notNull(),
  action: mysqlEnum("action", ["submitted", "approved", "rejected", "viewed", "viewed_document", "download_denied", "retention_deleted"]).notNull(),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type KycSubmission = typeof kycSubmissions.$inferSelect;
export type InsertKycSubmission = typeof kycSubmissions.$inferInsert;
export type KycAuditLog = typeof kycAuditLogs.$inferSelect;
