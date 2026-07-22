-- Rename blog track values: rust→kit, rpi→model, log→field
-- Run: npx wrangler d1 execute terra-db --remote --file=./migrations/005_rename_tracks.sql

UPDATE posts SET track = 'kit'   WHERE track = 'rust';
UPDATE posts SET track = 'model' WHERE track = 'rpi';
UPDATE posts SET track = 'field' WHERE track = 'log';
