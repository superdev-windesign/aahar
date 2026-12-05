-- Aahar pilot backend. MySQL 8 / MariaDB 10.6+.
CREATE TABLE IF NOT EXISTS homes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  prefs JSON NULL,
  week JSON NULL,
  week_start DATE NULL,
  profile JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cooks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'hi',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS home_cooks (
  home_id INT NOT NULL, cook_id INT NOT NULL,
  can_report BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (home_id, cook_id),
  FOREIGN KEY (home_id) REFERENCES homes(id) ON DELETE CASCADE,
  FOREIGN KEY (cook_id) REFERENCES cooks(id) ON DELETE CASCADE
);
-- Bearer tokens, stored only as SHA-256 hashes.
CREATE TABLE IF NOT EXISTS tokens (
  hash CHAR(64) PRIMARY KEY,
  role ENUM('family','cook') NOT NULL,
  owner_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- A token unused for TOKEN_IDLE_DAYS (app.js) stops working.
  last_used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS invites (
  code CHAR(6) PRIMARY KEY,
  home_id INT NOT NULL,
  cook_name VARCHAR(80) NOT NULL,
  cook_lang VARCHAR(8) NOT NULL DEFAULT 'hi',
  can_report BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  FOREIGN KEY (home_id) REFERENCES homes(id) ON DELETE CASCADE
);
-- What the cook did in a home on a day: menu seen, meals done, items finished.
CREATE TABLE IF NOT EXISTS reports (
  home_id INT NOT NULL, cook_id INT NOT NULL, day DATE NOT NULL,
  seen_at DATETIME NULL,
  done JSON NULL,
  finished JSON NULL,
  PRIMARY KEY (home_id, cook_id, day),
  FOREIGN KEY (home_id) REFERENCES homes(id) ON DELETE CASCADE,
  FOREIGN KEY (cook_id) REFERENCES cooks(id) ON DELETE CASCADE
);
-- Pilot usage log.
CREATE TABLE IF NOT EXISTS events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('family','cook') NOT NULL,
  owner_id INT NOT NULL,
  name VARCHAR(40) NOT NULL,
  data JSON NULL,
  at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (role, owner_id, at)
);
-- Google sign-in: one Google account owns one home.
CREATE TABLE IF NOT EXISTS accounts (
  google_sub VARCHAR(64) PRIMARY KEY,
  email VARCHAR(254) NULL,
  home_id INT NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (home_id) REFERENCES homes(id) ON DELETE CASCADE
);
