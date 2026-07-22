-- Add SEO override fields to posts
-- Run: npx wrangler d1 execute terra-db --remote --file=./migrations/003_add_seo_fields.sql

ALTER TABLE posts ADD COLUMN seo_title       TEXT NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN seo_description TEXT NOT NULL DEFAULT '';
