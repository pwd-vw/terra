-- Add cover_image column to posts
-- Run: npx wrangler d1 execute terra-db --remote --file=./migrations/002_add_cover_image.sql

ALTER TABLE posts ADD COLUMN cover_image TEXT NOT NULL DEFAULT '';
