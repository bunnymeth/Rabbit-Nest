CREATE TABLE `arxiv_papers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`arxivId` varchar(50) NOT NULL,
	`title` text NOT NULL,
	`authors` text,
	`summary` text,
	`category` varchar(50),
	`publishedDate` timestamp,
	`pdfUrl` varchar(255),
	`relevanceScore` decimal(5,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `arxiv_papers_id` PRIMARY KEY(`id`),
	CONSTRAINT `arxiv_papers_arxivId_unique` UNIQUE(`arxivId`)
);
--> statement-breakpoint
CREATE TABLE `daily_reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`reviewDate` timestamp NOT NULL,
	`totalTrades` int DEFAULT 0,
	`winTrades` int DEFAULT 0,
	`lossTrades` int DEFAULT 0,
	`totalProfitLoss` decimal(12,2) DEFAULT '0.00',
	`winRate` decimal(5,2) DEFAULT '0.00',
	`aiReview` text,
	`improvements` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `daily_reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text,
	`type` enum('signal','review','alert','info') NOT NULL,
	`isRead` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategy_signals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stockCode` varchar(10) NOT NULL,
	`stockName` varchar(50) NOT NULL,
	`signalType` enum('buy','sell','hold','strong_buy','strong_sell') NOT NULL,
	`confidence` decimal(5,2) NOT NULL,
	`reason` text,
	`strategy` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategy_signals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trades` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stockCode` varchar(10) NOT NULL,
	`stockName` varchar(50) NOT NULL,
	`tradeType` enum('long','short') NOT NULL,
	`entryPrice` decimal(10,2) NOT NULL,
	`entryTime` timestamp NOT NULL,
	`exitPrice` decimal(10,2),
	`exitTime` timestamp,
	`quantity` int NOT NULL,
	`profitLoss` decimal(12,2),
	`profitLossPercent` decimal(8,4),
	`status` enum('open','closed') NOT NULL DEFAULT 'open',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trades_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`lineNotificationEnabled` boolean DEFAULT true,
	`lineUserId` varchar(255),
	`googleSheetsEnabled` boolean DEFAULT false,
	`googleSheetsUrl` varchar(500),
	`dailyReviewTime` varchar(10) DEFAULT '16:00',
	`preferredStrategies` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_preferences_userId_unique` UNIQUE(`userId`)
);
