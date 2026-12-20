CREATE TABLE `folders` (
	`id` text PRIMARY KEY NOT NULL,
	`space_id` text NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `folders_space_id` ON `folders` (`space_id`);--> statement-breakpoint
ALTER TABLE `posts` ADD `folder_id` text;