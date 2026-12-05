-- Stop before changing data if a legacy payload cannot be represented by the new columns.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM gyms
        WHERE jsonb_typeof(payload) <> 'object'
           OR payload - ARRAY['id', 'name', 'type', 'description', 'city', 'address', 'latitude', 'longitude'] <> '{}'::jsonb
           OR payload->>'id' IS DISTINCT FROM id
           OR jsonb_typeof(payload->'name') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'type') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'description') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'city') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'address') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'latitude') IS DISTINCT FROM 'number'
           OR jsonb_typeof(payload->'longitude') IS DISTINCT FROM 'number'
    ) THEN
        RAISE EXCEPTION 'Cannot migrate gyms: payload has missing, invalid, or unrecognized fields';
    END IF;
    IF EXISTS (
        SELECT 1 FROM bookings
        WHERE jsonb_typeof(payload) <> 'object'
           OR payload - ARRAY['id', 'title', 'provider', 'location', 'date', 'time', 'kind'] <> '{}'::jsonb
           OR payload->>'id' IS DISTINCT FROM id
           OR jsonb_typeof(payload->'title') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'provider') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'location') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'date') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'time') IS DISTINCT FROM 'string'
           OR jsonb_typeof(payload->'kind') IS DISTINCT FROM 'string'
           OR payload->>'kind' NOT IN ('Class', 'Personal training')
    ) THEN
        RAISE EXCEPTION 'Cannot migrate bookings: payload has missing, invalid, or unrecognized fields';
    END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "bookings"
    ADD COLUMN "title" text,
    ADD COLUMN "provider" text,
    ADD COLUMN "location" text,
    ADD COLUMN "date" text,
    ADD COLUMN "time" text,
    ADD COLUMN "kind" text;
--> statement-breakpoint
ALTER TABLE "gyms"
    ADD COLUMN "name" text,
    ADD COLUMN "type" text,
    ADD COLUMN "description" text,
    ADD COLUMN "city" text,
    ADD COLUMN "address" text,
    ADD COLUMN "latitude" double precision,
    ADD COLUMN "longitude" double precision;
--> statement-breakpoint
UPDATE "bookings" SET
    "title" = payload->>'title',
    "provider" = payload->>'provider',
    "location" = payload->>'location',
    "date" = payload->>'date',
    "time" = payload->>'time',
    "kind" = payload->>'kind';
--> statement-breakpoint
UPDATE "gyms" SET
    "name" = payload->>'name',
    "type" = payload->>'type',
    "description" = payload->>'description',
    "city" = payload->>'city',
    "address" = payload->>'address',
    "latitude" = (payload->>'latitude')::double precision,
    "longitude" = (payload->>'longitude')::double precision;
--> statement-breakpoint
ALTER TABLE "bookings"
    ALTER COLUMN "title" SET NOT NULL,
    ALTER COLUMN "provider" SET NOT NULL,
    ALTER COLUMN "location" SET NOT NULL,
    ALTER COLUMN "date" SET NOT NULL,
    ALTER COLUMN "time" SET NOT NULL,
    ALTER COLUMN "kind" SET NOT NULL,
    DROP COLUMN "payload";
--> statement-breakpoint
ALTER TABLE "gyms"
    ALTER COLUMN "name" SET NOT NULL,
    ALTER COLUMN "type" SET NOT NULL,
    ALTER COLUMN "description" SET NOT NULL,
    ALTER COLUMN "city" SET NOT NULL,
    ALTER COLUMN "address" SET NOT NULL,
    ALTER COLUMN "latitude" SET NOT NULL,
    ALTER COLUMN "longitude" SET NOT NULL,
    DROP COLUMN "payload";
