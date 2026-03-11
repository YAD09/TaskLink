-- Add availability column to users table if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS availability TEXT DEFAULT 'ONLINE';

-- Update RLS to allow users to update their own availability
-- (Assuming RLS is already enabled and basic update policy exists)
