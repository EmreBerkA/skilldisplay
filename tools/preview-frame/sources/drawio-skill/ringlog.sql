-- Ringlog: the ringing database of Harl Point Observatory (invented).
-- Every bird caught in the mist nets gets a numbered ring; each later
-- catch or finding of that ring adds to its story.

CREATE TABLE sites (
  id          INTEGER PRIMARY KEY,
  code        VARCHAR(8) NOT NULL UNIQUE,
  habitat     VARCHAR(40),
  lat         NUMERIC(8,5),
  lon         NUMERIC(8,5)
);

CREATE TABLE net_lanes (
  id          INTEGER PRIMARY KEY,
  site_id     INTEGER NOT NULL REFERENCES sites(id),
  code        VARCHAR(6) NOT NULL,
  length_m    NUMERIC(4,1),
  mesh_mm     SMALLINT
);

CREATE TABLE sessions (
  id          INTEGER PRIMARY KEY,
  site_id     INTEGER NOT NULL REFERENCES sites(id),
  opened_at   TIMESTAMP NOT NULL,
  closed_at   TIMESTAMP,
  wind_bft    SMALLINT,
  cloud_okta  SMALLINT
);

CREATE TABLE ringers (
  id          INTEGER PRIMARY KEY,
  initials    CHAR(3) NOT NULL,
  permit      CHAR(1) NOT NULL
);

CREATE TABLE species (
  id          INTEGER PRIMARY KEY,
  euring      CHAR(5) NOT NULL UNIQUE,
  name        VARCHAR(60) NOT NULL,
  ring_size   VARCHAR(3) NOT NULL
);

CREATE TABLE ring_series (
  id          INTEGER PRIMARY KEY,
  size_code   VARCHAR(3) NOT NULL,
  prefix      CHAR(2) NOT NULL,
  first_no    INTEGER NOT NULL,
  last_no     INTEGER NOT NULL
);

CREATE TABLE rings (
  id          INTEGER PRIMARY KEY,
  series_id   INTEGER NOT NULL REFERENCES ring_series(id),
  ring_no     VARCHAR(10) NOT NULL UNIQUE,
  status      VARCHAR(10) NOT NULL
);

CREATE TABLE birds (
  id          INTEGER PRIMARY KEY,
  species_id  INTEGER NOT NULL REFERENCES species(id),
  ring_id     INTEGER NOT NULL UNIQUE REFERENCES rings(id),
  ringed_at   DATE NOT NULL
);

CREATE TABLE captures (
  id          INTEGER PRIMARY KEY,
  bird_id     INTEGER NOT NULL REFERENCES birds(id),
  lane_id     INTEGER REFERENCES net_lanes(id),
  session_id  INTEGER NOT NULL REFERENCES sessions(id),
  ringer_id   INTEGER NOT NULL REFERENCES ringers(id),
  caught_at   TIMESTAMP NOT NULL,
  retrap      BOOLEAN NOT NULL
);

CREATE TABLE biometrics (
  id          INTEGER PRIMARY KEY,
  capture_id  INTEGER NOT NULL UNIQUE REFERENCES captures(id),
  wing_mm     NUMERIC(4,1),
  mass_g      NUMERIC(5,1),
  fat_score   SMALLINT,
  age_code    CHAR(1),
  sex         CHAR(1)
);

CREATE TABLE recoveries (
  id          INTEGER PRIMARY KEY,
  bird_id     INTEGER NOT NULL REFERENCES birds(id),
  found_on    DATE NOT NULL,
  lat         NUMERIC(8,5),
  lon         NUMERIC(8,5),
  distance_km INTEGER,
  finding     VARCHAR(20)
);
