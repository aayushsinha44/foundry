CREATE TABLE `space_invites` (
	`token` text PRIMARY KEY NOT NULL,
	`space_id` text NOT NULL,
	`inviter_id` text NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `space_invites_space_id` ON `space_invites` (`space_id`);