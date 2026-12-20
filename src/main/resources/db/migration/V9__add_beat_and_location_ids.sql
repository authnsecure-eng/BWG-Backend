ALTER TABLE surveys
    ADD COLUMN IF NOT EXISTS beat VARCHAR(100),
    ADD COLUMN IF NOT EXISTS zone_id BIGINT,
    ADD COLUMN IF NOT EXISTS administrative_ward_id BIGINT,
    ADD COLUMN IF NOT EXISTS electoral_ward_id BIGINT,
    ADD COLUMN IF NOT EXISTS beat_id BIGINT;

CREATE INDEX IF NOT EXISTS idx_surveys_location_ids
    ON surveys (zone_id, administrative_ward_id, electoral_ward_id, beat_id);

CREATE INDEX IF NOT EXISTS idx_surveys_society_location_full
    ON surveys (LOWER(society_name), LOWER(zone), LOWER(ward), LOWER(electoral_ward), LOWER(beat));
