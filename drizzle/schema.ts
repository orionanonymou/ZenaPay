import { index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(), openId: varchar("openId", { length: 64 }).notNull().unique(), phone: varchar("phone", { length: 16 }).unique(), name: text("name"), email: varchar("email", { length: 320 }), loginMethod: varchar("loginMethod", { length: 64 }), role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(), status: mysqlEnum("status", ["active", "blocked"]).default("active").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(), lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const otpChallenges = mysqlTable("otp_challenges", {
  id: int("id").autoincrement().primaryKey(),
  phone: varchar("phone", { length: 16 }).notNull(),
  codeHmac: varchar("codeHmac", { length: 64 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  attemptsCount: int("attemptsCount").default(0).notNull(),
  status: mysqlEnum("status", ["active", "verified", "expired", "locked"]).default("active").notNull(),
  requestIp: varchar("requestIp", { length: 64 }),
  deviceId: varchar("deviceId", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  verifiedAt: timestamp("verifiedAt"),
}, (table) => ({
  phoneCreatedIdx: index("otp_challenges_phone_created_idx").on(table.phone, table.createdAt),
  ipCreatedIdx: index("otp_challenges_ip_created_idx").on(table.requestIp, table.createdAt),
  deviceCreatedIdx: index("otp_challenges_device_created_idx").on(table.deviceId, table.createdAt),
  statusExpiryIdx: index("otp_challenges_status_expiry_idx").on(table.status, table.expiresAt),
}));

export const adminCredentials = mysqlTable("admin_credentials", {
  id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull().unique(), email: varchar("email", { length: 320 }).notNull().unique(), passwordHash: varchar("passwordHash", { length: 512 }).notNull(), totpSecretCiphertext: text("totpSecretCiphertext").notNull(), totpEnabled: int("totpEnabled").default(1).notNull(), failedAttempts: int("failedAttempts").default(0).notNull(), lockedUntil: timestamp("lockedUntil"), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({ emailIdx: index("admin_credentials_email_idx").on(table.email) }));

export const adminSessions = mysqlTable("admin_sessions", {
  id: int("id").autoincrement().primaryKey(), tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(), userId: int("userId").notNull(), kind: mysqlEnum("kind", ["challenge", "active"]).notNull(), expiresAt: timestamp("expiresAt").notNull(), createdAt: timestamp("createdAt").defaultNow().notNull(), lastSeenAt: timestamp("lastSeenAt"), revokedAt: timestamp("revokedAt"),
}, (table) => ({ userKindIdx: index("admin_sessions_user_kind_idx").on(table.userId, table.kind), expiryIdx: index("admin_sessions_expiry_idx").on(table.expiresAt) }));

export const adminAuditLogs = mysqlTable("admin_audit_logs", {
  id: int("id").autoincrement().primaryKey(), adminUserId: int("adminUserId").notNull(), action: varchar("action", { length: 80 }).notNull(), resourceType: varchar("resourceType", { length: 50 }).notNull(), resourceId: varchar("resourceId", { length: 80 }), reason: text("reason"), createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({ createdIdx: index("admin_audit_logs_created_idx").on(table.createdAt), resourceIdx: index("admin_audit_logs_resource_idx").on(table.resourceType, table.resourceId) }));

export const virtualCards = mysqlTable("virtual_cards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  creationRequestId: varchar("creationRequestId", { length: 100 }),
  provider: varchar("provider", { length: 80 }).notNull(),
  providerCardId: varchar("providerCardId", { length: 255 }).notNull(),
  product: mysqlEnum("product", ["Standard", "Express"]).notNull(),
  status: mysqlEnum("status", ["active", "frozen", "suspended", "revoked"]).default("active").notNull(),
  last4: varchar("last4", { length: 4 }).notNull(),
  expiryMonth: int("expiryMonth"),
  expiryYear: int("expiryYear"),
  balanceXaf: int("balanceXaf").default(0).notNull(),
  currency: varchar("currency", { length: 3 }).default("XAF").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  frozenAt: timestamp("frozenAt"),
  revokedAt: timestamp("revokedAt"),
}, (table) => ({
  providerCardUnique: uniqueIndex("virtual_cards_provider_card_unique").on(table.provider, table.providerCardId),
  userCreationRequestUnique: uniqueIndex("virtual_cards_user_creation_request_unique").on(table.userId, table.creationRequestId),
  userStatusIdx: index("virtual_cards_user_status_idx").on(table.userId, table.status),
  providerStatusIdx: index("virtual_cards_provider_status_idx").on(table.provider, table.status),
}));

export const cardTransactions = mysqlTable("card_transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  virtualCardId: int("virtualCardId").notNull(),
  type: mysqlEnum("type", ["topup"]).notNull(),
  idempotencyKey: varchar("idempotencyKey", { length: 100 }).notNull(),
  providerTransactionId: varchar("providerTransactionId", { length: 255 }),
  operator: mysqlEnum("operator", ["Airtel Money", "Moov Money"]).notNull(),
  amountXaf: int("amountXaf").notNull(),
  feeXaf: int("feeXaf").default(0).notNull(),
  totalXaf: int("totalXaf").notNull(),
  status: mysqlEnum("status", ["pending", "success", "failed"]).default("pending").notNull(),
  failureCode: varchar("failureCode", { length: 80 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
}, (table) => ({
  userIdempotencyUnique: uniqueIndex("card_transactions_user_idempotency_unique").on(table.userId, table.idempotencyKey),
  providerTransactionUnique: uniqueIndex("card_transactions_provider_transaction_unique").on(table.providerTransactionId),
  userCreatedIdx: index("card_transactions_user_created_idx").on(table.userId, table.createdAt),
  cardCreatedIdx: index("card_transactions_card_created_idx").on(table.virtualCardId, table.createdAt),
  statusCreatedIdx: index("card_transactions_status_created_idx").on(table.status, table.createdAt),
}));

export const kycSubmissions = mysqlTable("kyc_submissions", {
  id: int("id").autoincrement().primaryKey(), userId: int("userId").notNull(), status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(), documentType: mysqlEnum("documentType", ["cni", "passport", "driving_license"]).notNull(), idDocumentKey: varchar("idDocumentKey", { length: 512 }).notNull(), selfieKey: varchar("selfieKey", { length: 512 }).notNull(), idDocumentSha256: varchar("idDocumentSha256", { length: 64 }), selfieSha256: varchar("selfieSha256", { length: 64 }), rejectionReason: text("rejectionReason"), submittedAt: timestamp("submittedAt").defaultNow().notNull(), reviewedAt: timestamp("reviewedAt"), reviewedBy: int("reviewedBy"), expiresAt: timestamp("expiresAt"), createdAt: timestamp("createdAt").defaultNow().notNull(), updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({ userSubmittedIdx: index("kyc_submissions_user_submitted_idx").on(table.userId, table.submittedAt), statusSubmittedIdx: index("kyc_submissions_status_submitted_idx").on(table.status, table.submittedAt) }));

export const kycAuditLogs = mysqlTable("kyc_audit_logs", {
  id: int("id").autoincrement().primaryKey(), submissionId: int("submissionId").notNull(), adminUserId: int("adminUserId").notNull(), action: mysqlEnum("action", ["submitted", "approved", "rejected", "viewed", "viewed_document", "download_denied", "retention_deleted"]).notNull(), reason: text("reason"), createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = Omit<typeof users.$inferSelect, "status" | "phone"> & { status?: "active" | "blocked" | null; phone?: string | null };
export type InsertUser = typeof users.$inferInsert;
export type OtpChallenge = typeof otpChallenges.$inferSelect;
export type InsertOtpChallenge = typeof otpChallenges.$inferInsert;
export type AdminCredential = typeof adminCredentials.$inferSelect;
export type AdminSession = typeof adminSessions.$inferSelect;
export type AdminAuditLog = typeof adminAuditLogs.$inferSelect;
export type VirtualCard = typeof virtualCards.$inferSelect;
export type InsertVirtualCard = typeof virtualCards.$inferInsert;
export type CardTransaction = typeof cardTransactions.$inferSelect;
export type InsertCardTransaction = typeof cardTransactions.$inferInsert;
export type KycSubmission = typeof kycSubmissions.$inferSelect;
export type InsertKycSubmission = typeof kycSubmissions.$inferInsert;
export type KycAuditLog = typeof kycAuditLogs.$inferSelect;
