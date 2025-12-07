-- SQL script to grant permissions to appuser
-- Run this after connecting as 'postgres' user in pgAdmin Query Tool
-- Make sure you're connected to the 'harmoviajobs' database

-- Grant database access
GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;

-- Grant schema privileges (run this while connected to harmoviajobs database)
GRANT ALL ON SCHEMA public TO appuser;

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO appuser;

-- Make appuser owner of the database (optional, more permissive)
-- ALTER DATABASE harmoviajobs OWNER TO appuser;

-- Verify permissions (run this in psql, not pgAdmin)
-- \du appuser

