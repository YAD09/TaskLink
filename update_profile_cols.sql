
-- Ensure bio column exists
ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT;

-- Ensure college column exists (just in case)
ALTER TABLE users ADD COLUMN IF NOT EXISTS college TEXT;

-- Ensure availability column exists
ALTER TABLE users ADD COLUMN IF NOT EXISTS availability TEXT DEFAULT 'ONLINE';
