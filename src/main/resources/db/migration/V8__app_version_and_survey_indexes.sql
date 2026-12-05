CREATE TABLE IF NOT EXISTS app_version_config (
    id BIGINT PRIMARY KEY,
    platform VARCHAR(20) NOT NULL DEFAULT 'android',
    latest_version VARCHAR(30) NOT NULL,
    latest_version_code INT NOT NULL DEFAULT 1,
    min_supported_version VARCHAR(30) NOT NULL DEFAULT '1.0.0',
    force_update BOOLEAN NOT NULL DEFAULT FALSE,
    update_source VARCHAR(20) NOT NULL DEFAULT 'PLAYSTORE',
    playstore_url VARCHAR(500),
    custom_apk_filename VARCHAR(255),
    release_notes TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO app_version_config (
    id, platform, latest_version, latest_version_code, min_supported_version,
    force_update, update_source, playstore_url, custom_apk_filename, release_notes
)
VALUES (
    1, 'android', '1.0.0', 1, '1.0.0',
    FALSE, 'PLAYSTORE',
    'https://play.google.com/store/apps/details?id=com.bwgmobile',
    'bwg-mobile-latest.apk',
    'Initial release'
)
ON CONFLICT (id) DO NOTHING;

-- Performance indexes for duplicate society check & survey listing/sorting
CREATE INDEX IF NOT EXISTS idx_surveys_society_location
    ON surveys (LOWER(society_name), LOWER(zone), LOWER(ward), LOWER(electoral_ward));

CREATE INDEX IF NOT EXISTS idx_surveys_created_at
    ON surveys (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_surveys_category_status
    ON surveys (LOWER(category), LOWER(status));
