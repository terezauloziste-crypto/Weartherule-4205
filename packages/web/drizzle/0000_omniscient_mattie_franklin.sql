CREATE TABLE `shop_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`claim_hash` text NOT NULL,
	`stripe_session` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`total` integer NOT NULL,
	`contents` text NOT NULL,
	`created_at` integer NOT NULL,
	`paid_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `shop_orders_stripe_session_unique` ON `shop_orders` (`stripe_session`);