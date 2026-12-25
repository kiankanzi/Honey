ALTER TABLE `articles` ADD `fa` text;--> statement-breakpoint
ALTER TABLE `categories` ADD `fa` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `currency` text DEFAULT 'USD' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `fa` text;--> statement-breakpoint
ALTER TABLE `recipes` ADD `fa` text;--> statement-breakpoint
ALTER TABLE `variants` ADD `price_toman` integer;--> statement-breakpoint
ALTER TABLE `variants` ADD `label_fa` text;