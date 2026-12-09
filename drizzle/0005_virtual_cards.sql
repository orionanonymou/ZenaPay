CREATE TABLE `virtual_cards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`provider` varchar(80) NOT NULL,
	`providerCardId` varchar(255) NOT NULL,
	`product` enum('Standard','Express') NOT NULL,
	`status` enum('active','frozen','suspended','revoked') NOT NULL DEFAULT 'active',
	`last4` varchar(4) NOT NULL,
	`expiryMonth` int,
	`expiryYear` int,
	`balanceXaf` int NOT NULL DEFAULT 0,
	`currency` varchar(3) NOT NULL DEFAULT 'XAF',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`frozenAt` timestamp,
	`revokedAt` timestamp,
	CONSTRAINT `virtual_cards_id` PRIMARY KEY(`id`),
	CONSTRAINT `virtual_cards_provider_card_unique` UNIQUE(`provider`,`providerCardId`)
);
--> statement-breakpoint
CREATE INDEX `virtual_cards_user_status_idx` ON `virtual_cards` (`userId`,`status`);--> statement-breakpoint
CREATE INDEX `virtual_cards_provider_status_idx` ON `virtual_cards` (`provider`,`status`);