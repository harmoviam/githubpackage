-- Migration: Add Google OAuth support
-- This migration adds google_id fields and makes password nullable for OAuth users

-- Add google_id to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;

-- Make password nullable for OAuth users
ALTER TABLE users 
ALTER COLUMN password DROP NOT NULL;

-- Add index for google_id
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);

-- Add google_id to employers table
ALTER TABLE employers 
ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;

-- Make password nullable for OAuth employers
ALTER TABLE employers 
ALTER COLUMN password DROP NOT NULL;

-- Add index for google_id
CREATE INDEX IF NOT EXISTS idx_employers_google_id ON employers(google_id);

