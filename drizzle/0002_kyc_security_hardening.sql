ALTER TABLE `kyc_audit_logs` MODIFY COLUMN `action` enum('submitted','approved','rejected','viewed','viewed_document','download_denied','retention_deleted') NOT NULL;--> statement-breakpoint
ALTER TABLE `kyc_submissions` ADD `idDocumentSha256` varchar(64);--> statement-breakpoint
ALTER TABLE `kyc_submissions` ADD `selfieSha256` varchar(64);--> statement-breakpoint
ALTER TABLE `kyc_submissions` ADD `expiresAt` timestamp;--> statement-breakpoint
ALTER TABLE `kyc_submissions` ADD `createdAt` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `kyc_submissions` ADD `updatedAt` timestamp DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
CREATE INDEX `kyc_submissions_user_submitted_idx` ON `kyc_submissions` (`userId`,`submittedAt`);--> statement-breakpoint
CREATE INDEX `kyc_submissions_status_submitted_idx` ON `kyc_submissions` (`status`,`submittedAt`);