-- Concord Landing: Survey + Map Complaints
-- Run once when DB is first created (e.g. via Docker init or manually).

-- Survey responses (Final_concord_safety_survey_v5.html)
-- Store full form as JSON; keys match input names (zip, travel_mode, safety_concerns[], etc.)
CREATE TABLE IF NOT EXISTS survey_responses (
  id         SERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payload    JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_survey_created_at ON survey_responses (created_at);
CREATE INDEX IF NOT EXISTS idx_survey_zip ON survey_responses ((payload->>'zip'));

-- Map complaints (final concord_ss4a_webpage v1.html – click-on-map form)
CREATE TABLE IF NOT EXISTS map_complaints (
  id               SERIAL PRIMARY KEY,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name             VARCHAR(255) NOT NULL DEFAULT 'Anonymous',
  contact          VARCHAR(500),
  complaint        TEXT NOT NULL,
  lat              DOUBLE PRECISION NOT NULL,
  lng              DOUBLE PRECISION NOT NULL,
  location_address VARCHAR(500)
);

CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON map_complaints (created_at);
CREATE INDEX IF NOT EXISTS idx_complaints_lat_lng ON map_complaints (lat, lng);
