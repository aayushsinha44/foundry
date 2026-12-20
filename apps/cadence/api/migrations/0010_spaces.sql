ALTER TABLE `channels` RENAME COLUMN "user_id" TO "space_id";--> statement-breakpoint
ALTER TABLE `media` RENAME COLUMN "user_id" TO "space_id";--> statement-breakpoint
ALTER TABLE `posts` RENAME COLUMN "user_id" TO "space_id";--> statement-breakpoint
CREATE TABLE `space_members` (
	`space_id` text NOT NULL,
	`user_id` text NOT NULL,
	`role` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`space_id`, `user_id`)
);
--> statement-breakpoint
CREATE INDEX `space_members_user_id` ON `space_members` (`user_id`);--> statement-breakpoint
CREATE TABLE `spaces` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
DROP INDEX `channels_user_id`;--> statement-breakpoint
DROP INDEX `channels_user_account`;--> statement-breakpoint
CREATE INDEX `channels_space_id` ON `channels` (`space_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `channels_space_account` ON `channels` (`space_id`,`platform`,`external_id`);--> statement-breakpoint
DROP INDEX `media_user_id`;--> statement-breakpoint
CREATE INDEX `media_space_id` ON `media` (`space_id`);--> statement-breakpoint
DROP INDEX `posts_user_created`;--> statement-breakpoint
CREATE INDEX `posts_space_created` ON `posts` (`space_id`,`created_at`,`id`);--> statement-breakpoint
-- Everyone gets a space with their own user id, which is what everything they have already carries.
INSERT INTO `spaces` (`id`, `name`, `created_at`, `updated_at`) SELECT `id`, substr(`name`, 1, instr(`name` || ' ', ' ') - 1) || '''s space', `created_at`, `created_at` FROM `users`;--> statement-breakpoint
INSERT INTO `space_members` (`space_id`, `user_id`, `role`, `created_at`, `updated_at`) SELECT `id`, `id`, 'owner', `created_at`, `created_at` FROM `users`;
