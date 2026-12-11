-- Aahar pilot backend. PostgreSQL 15+ (Supabase). Safe to run again.
CREATE TABLE IF NOT EXISTS homes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  prefs JSONB NULL,
  week JSONB NULL,
  week_start DATE NULL,
  profile JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cooks (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'hi',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- The cook's own mobile number, which she gives in her lobby. Shown only to families she cooks for.
ALTER TABLE cooks ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NULL;
CREATE TABLE IF NOT EXISTS home_cooks (
  home_id INT NOT NULL REFERENCES homes(id) ON DELETE CASCADE,
  cook_id INT NOT NULL REFERENCES cooks(id) ON DELETE CASCADE,
  can_report BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (home_id, cook_id)
);
-- Bearer tokens, stored only as SHA-256 hashes.
CREATE TABLE IF NOT EXISTS tokens (
  hash CHAR(64) PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('family', 'cook')),
  owner_id INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- A token unused for TOKEN_IDLE_DAYS (app.js) stops working.
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS invites (
  code CHAR(6) PRIMARY KEY,
  home_id INT NOT NULL REFERENCES homes(id) ON DELETE CASCADE,
  cook_name VARCHAR(80) NOT NULL,
  cook_lang VARCHAR(8) NOT NULL DEFAULT 'hi',
  can_report BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ NULL
);
-- What the cook did in a home on a day (India date): menu seen, meals done, items finished.
CREATE TABLE IF NOT EXISTS reports (
  home_id INT NOT NULL REFERENCES homes(id) ON DELETE CASCADE,
  cook_id INT NOT NULL REFERENCES cooks(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  seen_at TIMESTAMPTZ NULL,
  done JSONB NULL,
  finished JSONB NULL,
  PRIMARY KEY (home_id, cook_id, day)
);
-- Pilot usage log.
CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('family', 'cook')),
  owner_id INT NOT NULL,
  name VARCHAR(40) NOT NULL,
  data JSONB NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS events_owner ON events (role, owner_id, at);
-- Google sign-in: one Google account owns one home.
CREATE TABLE IF NOT EXISTS accounts (
  google_sub VARCHAR(64) PRIMARY KEY,
  email VARCHAR(254) NULL,
  home_id INT NOT NULL UNIQUE REFERENCES homes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- More families run by the same Google account (its first family is accounts.home_id).
CREATE TABLE IF NOT EXISTS account_homes (
  google_sub VARCHAR(64) NOT NULL REFERENCES accounts(google_sub) ON DELETE CASCADE,
  home_id INT NOT NULL UNIQUE REFERENCES homes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (google_sub, home_id)
);
ALTER TABLE account_homes ENABLE ROW LEVEL SECURITY;

-- Supabase exposes the public schema through its REST API to anyone with the publishable key.
-- Row-level security with no policies closes that door: only the API server
-- (connecting as the database owner) can read or write these tables.
ALTER TABLE homes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_cooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
