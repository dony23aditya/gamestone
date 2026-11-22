CREATE TABLE `deposits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`depositNumber` varchar(32) NOT NULL,
	`userId` int NOT NULL,
	`method` enum('VA','QRIS','TRANSFER') NOT NULL,
	`amount` int NOT NULL,
	`status` enum('PENDING','PAID','FAILED','CANCELLED') NOT NULL DEFAULT 'PENDING',
	`reference` varchar(160),
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `deposits_id` PRIMARY KEY(`id`),
	CONSTRAINT `deposits_number_unique` UNIQUE(`depositNumber`)
);
--> statement-breakpoint
CREATE TABLE `ledgerEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`direction` enum('CREDIT','DEBIT') NOT NULL,
	`amount` int NOT NULL,
	`balanceBefore` int NOT NULL,
	`balanceAfter` int NOT NULL,
	`reason` varchar(80) NOT NULL,
	`referenceType` varchar(40),
	`referenceId` varchar(80),
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ledgerEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `products` ADD `costPrice` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `status` enum('active','suspended') DEFAULT 'active' NOT NULL;--> statement-breakpoint
CREATE INDEX `deposits_user_created_idx` ON `deposits` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `deposits_status_idx` ON `deposits` (`status`);--> statement-breakpoint
CREATE INDEX `ledger_user_created_idx` ON `ledgerEntries` (`userId`,`createdAt`);