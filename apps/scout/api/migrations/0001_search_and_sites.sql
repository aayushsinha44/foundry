-- Full-text search over jobs, which triggers keep the same as the table. D1 cannot export a database with it:
-- drop jobs_search first, and make it again after with this file and INSERT INTO jobs_search (jobs_search) VALUES ('rebuild').
CREATE VIRTUAL TABLE `jobs_search` USING fts5(title, company, location, skills, content='jobs', content_rowid='id', tokenize='porter unicode61');
--> statement-breakpoint
CREATE TRIGGER `jobs_search_insert` AFTER INSERT ON `jobs` BEGIN
  INSERT INTO jobs_search (rowid, title, company, location, skills) VALUES (new.id, new.title, new.company, new.location, new.skills);
END;
--> statement-breakpoint
CREATE TRIGGER `jobs_search_delete` AFTER DELETE ON `jobs` BEGIN
  INSERT INTO jobs_search (jobs_search, rowid, title, company, location, skills) VALUES ('delete', old.id, old.title, old.company, old.location, old.skills);
END;
--> statement-breakpoint
CREATE TRIGGER `jobs_search_update` AFTER UPDATE OF title, company, location, skills ON `jobs` BEGIN
  INSERT INTO jobs_search (jobs_search, rowid, title, company, location, skills) VALUES ('delete', old.id, old.title, old.company, old.location, old.skills);
  INSERT INTO jobs_search (rowid, title, company, location, skills) VALUES (new.id, new.title, new.company, new.location, new.skills);
END;
--> statement-breakpoint
INSERT INTO `site_settings` (`site`, `boards_per_run`) VALUES ('greenhouse', 60), ('ashby', 40), ('lever', 60);
