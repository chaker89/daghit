-- Copy the existing hash before dropping the credentials table.
ALTER TABLE "users" ADD COLUMN "password_hash" text;
--> statement-breakpoint
UPDATE "users"
SET "password_hash" = "user_credentials"."password_hash"
FROM "user_credentials"
WHERE "user_credentials"."user_id" = "users"."id";
--> statement-breakpoint
-- Missing hashes abort the migration instead of creating unusable accounts.
ALTER TABLE "users" ALTER COLUMN "password_hash" SET NOT NULL;
--> statement-breakpoint
DROP TABLE "user_credentials";
