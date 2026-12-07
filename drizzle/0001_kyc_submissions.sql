CREATE TABLE `kyc_audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`submissionId` int NOT NULL,
	`adminUserId` int NOT NULL,
	`action` enum('approved','rejected','viewed') NOT NULL,
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `kyc_audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `kyc_submissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`documentType` enum('cni','passport','driving_license') NOT NULL,
	`idDocumentKey` varchar(512) NOT NULL,
	`selfieKey` varchar(512) NOT NULL,
	`rejectionReason` text,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`reviewedAt` timestamp,
	`reviewedBy` int,
	CONSTRAINT `kyc_submissions_id` PRIMARY KEY(`id`)
);
