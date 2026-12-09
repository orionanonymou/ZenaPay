CREATE TABLE `admin_audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`adminUserId` int NOT NULL,
	`action` varchar(80) NOT NULL,
	`resourceType` varchar(50) NOT NULL,
	`resourceId` varchar(80),
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `admin_audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `status` enum('active','blocked') DEFAULT 'active' NOT NULL;--> statement-breakpoint
CREATE INDEX `admin_audit_logs_created_idx` ON `admin_audit_logs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `admin_audit_logs_resource_idx` ON `admin_audit_logs` (`resourceType`,`resourceId`);