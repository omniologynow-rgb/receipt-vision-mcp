-- Helper function to get the current user's ID from the session context
-- This will be set by the application using 'SET LOCAL app.current_user_id = ...'
CREATE OR REPLACE FUNCTION current_app_user_id()
RETURNS UUID AS $$
BEGIN
  -- Use 'true' to allow the setting to be missing without throwing an error
  RETURN current_setting('app.current_user_id', true)::UUID;
EXCEPTION
  -- If the setting is not a valid UUID or is missing, return NULL
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Users table to store basic user information and monthly allowance
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  monthly_allowance INT NOT NULL DEFAULT 1000,
  allowance_used INT NOT NULL DEFAULT 0
);

-- API keys table for authentication
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key_hash TEXT NOT NULL UNIQUE,
  key_hint TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ
);

-- Extractions table to store results from the Anthropic model
CREATE TABLE extractions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  schema_version INT NOT NULL,
  doc_hash TEXT NOT NULL,
  content JSONB,
  raw_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  idempotency_key TEXT,
  UNIQUE(user_id, tool_name, schema_version, doc_hash),
  UNIQUE(idempotency_key)
);

-- Usage events table for auditing and billing
CREATE TABLE usage_events (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  extraction_id UUID REFERENCES extractions(id) ON DELETE SET NULL,
  units_charged INT NOT NULL,
  event_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE extractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can only see and manage their own user record
CREATE POLICY "Allow users to manage their own data"
ON users
FOR ALL
USING (id = current_app_user_id())
WITH CHECK (id = current_app_user_id());

-- Users can only see and manage their own API keys
CREATE POLICY "Allow users to manage their own API keys"
ON api_keys
FOR ALL
USING (user_id = current_app_user_id())
WITH CHECK (user_id = current_app_user_id());

-- Users can only see and manage their own extractions
CREATE POLICY "Allow users to manage their own extractions"
ON extractions
FOR ALL
USING (user_id = current_app_user_id())
WITH CHECK (user_id = current_app_user_id());

-- Users can only see their own usage events
CREATE POLICY "Allow users to see their own usage events"
ON usage_events
FOR ALL
USING (user_id = current_app_user_id())
WITH CHECK (user_id = current_app_user_id());
