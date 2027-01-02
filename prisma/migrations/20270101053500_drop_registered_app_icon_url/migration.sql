-- Drop deprecated icon_url column from registered_apps (replaced by originUrl favicon resolution)
ALTER TABLE "registered_apps" DROP COLUMN IF EXISTS "icon_url";
