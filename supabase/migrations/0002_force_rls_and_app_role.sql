-- Create a dedicated application role with restricted permissions
-- This role will be used by the Fastify server to interact with the database.
-- It cannot log in and cannot bypass RLS.
CREATE ROLE recv_app NOLOGIN NOBYPASSRLS;

-- Grant usage on the public schema to the new role
GRANT USAGE ON SCHEMA public TO recv_app;

-- Grant necessary permissions on the tables to the new role
GRANT SELECT, INSERT, UPDATE, DELETE ON users TO recv_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON api_keys TO recv_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON extractions TO recv_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON usage_events TO recv_app;

-- Grant usage on sequences for tables with serial primary keys
GRANT USAGE ON SEQUENCE usage_events_id_seq TO recv_app;

-- Enforce RLS on all tables for all roles, including the owner.
-- This is a critical security measure to prevent accidental bypass.
ALTER TABLE users FORCE ROW LEVEL SECURITY;
ALTER TABLE api_keys FORCE ROW LEVEL SECURITY;
ALTER TABLE extractions FORCE ROW LEVEL SECURITY;
ALTER TABLE usage_events FORCE ROW LEVEL SECURITY;
