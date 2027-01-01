-- No player names, e-mail addresses or access codes are stored.
CREATE SCHEMA IF NOT EXISTS vinnoe;
REVOKE ALL ON SCHEMA vinnoe FROM PUBLIC;
CREATE TABLE IF NOT EXISTS vinnoe.players (
  key_hash text PRIMARY KEY CHECK (length(key_hash)=64),
  revision uuid NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS vinnoe.saves (
  key_hash text PRIMARY KEY REFERENCES vinnoe.players(key_hash) ON DELETE CASCADE,
  progress jsonb NOT NULL CHECK (jsonb_typeof(progress)='object' AND octet_length(progress::text)<=131072)
);
REVOKE ALL ON vinnoe.players, vinnoe.saves FROM PUBLIC;
