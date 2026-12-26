CREATE TABLE IF NOT EXISTS health_onboarding (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  schema_version INTEGER NOT NULL CHECK (schema_version >= 1),
  reporting_timezone TEXT NOT NULL,
  completed_at INTEGER NOT NULL
);
