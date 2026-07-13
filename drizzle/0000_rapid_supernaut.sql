CREATE TABLE `connectors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner_email` text NOT NULL,
	`provider` text NOT NULL,
	`name` text NOT NULL,
	`external_id` text NOT NULL,
	`token_cipher` text NOT NULL,
	`token_iv` text NOT NULL,
	`api_version` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`last_error` text,
	`last_synced_at` text,
	`sync_interval` integer DEFAULT 60 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`owner_email`) REFERENCES `users`(`email`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `connectors_owner_provider_external_idx` ON `connectors` (`owner_email`,`provider`,`external_id`);--> statement-breakpoint
CREATE INDEX `connectors_owner_idx` ON `connectors` (`owner_email`);--> statement-breakpoint
CREATE TABLE `sheet_configs` (
	`owner_email` text PRIMARY KEY NOT NULL,
	`endpoint` text NOT NULL,
	`sheet_name` text DEFAULT 'Dashboard MXH' NOT NULL,
	`secret_cipher` text NOT NULL,
	`secret_iv` text NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`owner_email`) REFERENCES `users`(`email`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `social_posts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner_email` text NOT NULL,
	`connector_id` integer NOT NULL,
	`provider_post_id` text NOT NULL,
	`provider` text NOT NULL,
	`channel_name` text NOT NULL,
	`message` text DEFAULT '' NOT NULL,
	`permalink` text DEFAULT '' NOT NULL,
	`published_at` text NOT NULL,
	`likes` integer DEFAULT 0 NOT NULL,
	`comments` integer DEFAULT 0 NOT NULL,
	`shares` integer DEFAULT 0 NOT NULL,
	`reach` integer DEFAULT 0 NOT NULL,
	`impressions` integer DEFAULT 0 NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`owner_email`) REFERENCES `users`(`email`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`connector_id`) REFERENCES `connectors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `social_posts_connector_post_idx` ON `social_posts` (`connector_id`,`provider_post_id`);--> statement-breakpoint
CREATE INDEX `social_posts_owner_published_idx` ON `social_posts` (`owner_email`,`published_at`);--> statement-breakpoint
CREATE TABLE `sync_runs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner_email` text NOT NULL,
	`connector_id` integer,
	`started_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`completed_at` text,
	`status` text DEFAULT 'running' NOT NULL,
	`fetched_count` integer DEFAULT 0 NOT NULL,
	`error` text,
	FOREIGN KEY (`owner_email`) REFERENCES `users`(`email`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`connector_id`) REFERENCES `connectors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `sync_runs_owner_started_idx` ON `sync_runs` (`owner_email`,`started_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`email` text PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`role` text DEFAULT 'admin' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`last_seen_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
