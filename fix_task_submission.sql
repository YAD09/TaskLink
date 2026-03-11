-- FIX TASK SUBMISSION PERSISTENCE & VISIBILITY

-- 1. Add 'proofs' column if it doesn't exist (JSONB to store file metadata/base64)
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS proofs JSONB DEFAULT '{}'::jsonb;

-- 2. Ensure RLS is enabled
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 3. Update Policies to allow Executor to submit work
-- Drop existing potential conflict policies (adjust names if needed based on your setup)
DROP POLICY IF EXISTS "Executor Update Task" ON tasks;
DROP POLICY IF EXISTS "Involved Parties Update Task" ON tasks;

-- Create comprehensive update policy
CREATE POLICY "Involved Parties Update Task" ON tasks
  FOR UPDATE USING (
    auth.uid() = poster_id OR  -- Poster can update their task
    auth.uid() = executor_id   -- Executor can update (submit work, change status)
  )
  WITH CHECK (
    auth.uid() = poster_id OR
    auth.uid() = executor_id
  );

-- 4. Ensure Public/Authenticated Read Access
-- (Usually already exists, but ensuring it here)
DROP POLICY IF EXISTS "Public Read Tasks" ON tasks;
CREATE POLICY "Public Read Tasks" ON tasks
  FOR SELECT USING (true);
