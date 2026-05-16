-- Stellar Indexer API — initial PostgreSQL setup
-- Runs automatically when the postgres container is first created

-- Enable useful extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";     -- trigram search on text fields
CREATE EXTENSION IF NOT EXISTS "btree_gin";   -- composite GIN indexes

-- Create application role with least-privilege access
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'stellar_app') THEN
    CREATE ROLE stellar_app WITH LOGIN PASSWORD 'stellar_app_password';
  END IF;
END;
$$;

GRANT CONNECT ON DATABASE stellar_indexer TO stellar_app;
GRANT USAGE ON SCHEMA public TO stellar_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO stellar_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO stellar_app;

-- Read-only role for analytics / dashboard queries
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'stellar_reader') THEN
    CREATE ROLE stellar_reader WITH LOGIN PASSWORD 'stellar_reader_password';
  END IF;
END;
$$;

GRANT CONNECT ON DATABASE stellar_indexer TO stellar_reader;
GRANT USAGE ON SCHEMA public TO stellar_reader;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO stellar_reader;
