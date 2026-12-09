CREATE TABLE `card_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`virtualCardId` int NOT NULL,
	`type` enum('topup') NOT NULL,
	`idempotencyKey` varchar(100) NOT NULL,
	`providerTransactionId` varchar(255),
	`operator` enum('Airtel Money','Moov Money') NOT NULL,
	`amountXaf` int NOT NULL,
	`feeXaf` int NOT NULL DEFAULT 0,
	`totalXaf` int NOT NULL,
	`status` enum('pending','success','failed') NOT NULL DEFAULT 'pending',
	`failureCode` varchar(80),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `card_transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `card_transactions_user_idempotency_unique` UNIQUE(`userId`,`idempotencyKey`),
	CONSTRAINT `card_transactions_provider_transaction_unique` UNIQUE(`providerTransactionId`)
);
--> statement-breakpoint
CREATE INDEX `card_transactions_user_created_idx` ON `card_transactions` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `card_transactions_card_created_idx` ON `card_transactions` (`virtualCardId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `card_transactions_status_created_idx` ON `card_transactions` (`status`,`createdAt`);