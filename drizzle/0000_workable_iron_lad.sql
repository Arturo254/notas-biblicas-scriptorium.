CREATE TABLE `bible_notes` (
	`id` varchar(96) NOT NULL,
	`userId` int NOT NULL,
	`collectionId` varchar(96),
	`title` varchar(240) NOT NULL,
	`content` text NOT NULL,
	`book` varchar(120) NOT NULL DEFAULT '',
	`tags` json NOT NULL,
	`diagrams` json NOT NULL,
	`references` json NOT NULL,
	`favorite` enum('false','true') NOT NULL DEFAULT 'false',
	`pinned` enum('false','true') NOT NULL DEFAULT 'false',
	`archived` enum('false','true') NOT NULL DEFAULT 'false',
	`clientUpdatedAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bible_notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collections` (
	`id` varchar(96) NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` text,
	`accent` varchar(24) NOT NULL DEFAULT 'amber',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `collections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
--> statement-breakpoint
CREATE INDEX `bible_notes_user_updated_idx` ON `bible_notes` (`userId`,`updatedAt`);--> statement-breakpoint
CREATE INDEX `bible_notes_user_collection_idx` ON `bible_notes` (`userId`,`collectionId`);--> statement-breakpoint
CREATE INDEX `collections_user_updated_idx` ON `collections` (`userId`,`updatedAt`);