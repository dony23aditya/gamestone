CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderNumber` varchar(32) NOT NULL,
	`userId` int NOT NULL,
	`productId` int NOT NULL,
	`productTitle` varchar(160) NOT NULL,
	`productSubtitle` varchar(160) NOT NULL,
	`recipient` varchar(160) NOT NULL,
	`serverId` varchar(80),
	`paymentMethod` varchar(32) NOT NULL,
	`productAmount` int NOT NULL,
	`serviceFee` int NOT NULL,
	`totalAmount` int NOT NULL,
	`status` enum('PENDING PAYMENT','PROCESSING','SUCCESS','FAILED') NOT NULL DEFAULT 'PENDING PAYMENT',
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_number_unique` UNIQUE(`orderNumber`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(120) NOT NULL,
	`title` varchar(160) NOT NULL,
	`subtitle` varchar(160) NOT NULL,
	`category` enum('game','pulsa','data','voucher') NOT NULL,
	`provider` varchar(120) NOT NULL,
	`price` int NOT NULL,
	`oldPrice` int,
	`tag` varchar(80),
	`meta` varchar(160) NOT NULL,
	`image` varchar(500),
	`accent` varchar(255) NOT NULL,
	`badgeTone` enum('amber','cyan','lime'),
	`active` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `openId` varchar(128) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `passwordHash` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `balance` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);--> statement-breakpoint
CREATE INDEX `orders_user_created_idx` ON `orders` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `orders_status_idx` ON `orders` (`status`);--> statement-breakpoint
CREATE INDEX `products_category_active_idx` ON `products` (`category`,`active`);