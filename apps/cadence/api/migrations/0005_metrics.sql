CREATE TABLE `post_metrics` (
	`target_id` text NOT NULL,
	`day` text NOT NULL,
	`metrics` text NOT NULL,
	`note` text,
	`read_at` integer NOT NULL,
	PRIMARY KEY(`target_id`, `day`)
);
