-- Every post so far is complete, as a draft needed everything too, so each is ready.
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`video_id` text,
	`thumbnail_id` text,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`tags` text NOT NULL,
	`made_with_ai` integer,
	`publish_at` integer,
	`state` text DEFAULT 'ready' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_posts`("id", "user_id", "video_id", "thumbnail_id", "title", "description", "tags", "made_with_ai", "publish_at", "state", "created_at", "updated_at") SELECT "id", "user_id", "video_id", "thumbnail_id", "title", "description", "tags", "made_with_ai", "publish_at", 'ready', "created_at", "updated_at" FROM `posts`;--> statement-breakpoint
DROP TABLE `posts`;--> statement-breakpoint
ALTER TABLE `__new_posts` RENAME TO `posts`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `posts_user_created` ON `posts` (`user_id`,`created_at`,`id`);