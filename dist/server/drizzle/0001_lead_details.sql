ALTER TABLE inquiries ADD COLUMN project TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN notification_status TEXT NOT NULL DEFAULT 'unconfigured';
