CREATE TABLE `otp_challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`phone` varchar(16) NOT NULL,
	`codeHmac` varchar(64) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`attemptsCount` int NOT NULL DEFAULT 0,
	`status` enum('active','verified','expired','locked') NOT NULL DEFAULT 'active',
	`requestIp` varchar(64),
	`deviceId` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`verifiedAt` timestamp,
	CONSTRAINT `otp_challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(16);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_phone_unique` UNIQUE(`phone`);--> statement-breakpoint
CREATE INDEX `otp_challenges_phone_created_idx` ON `otp_challenges` (`phone`,`createdAt`);--> statement-breakpoint
CREATE INDEX `otp_challenges_ip_created_idx` ON `otp_challenges` (`requestIp`,`createdAt`);--> statement-breakpoint
CREATE INDEX `otp_challenges_device_created_idx` ON `otp_challenges` (`deviceId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `otp_challenges_status_expiry_idx` ON `otp_challenges` (`status`,`expiresAt`);