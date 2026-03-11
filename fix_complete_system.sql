-- COMPREHENSIVE FIX: SUBMISSIONS & OFFER ACCEPTANCE

-- ==========================================
-- 1. TASK SUBMISSION FIXES (Executor Side)
-- ==========================================

-- Add 'proofs' column if missing
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS proofs JSONB DEFAULT '{}'::jsonb;

-- Enable RLS on tasks
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Allow Executor to update the task (Submit work)
DROP POLICY IF EXISTS "Involved Parties Update Task" ON tasks;
CREATE POLICY "Involved Parties Update Task" ON tasks
  FOR UPDATE USING (
    auth.uid() = poster_id OR 
    auth.uid() = executor_id
  )
  WITH CHECK (
    auth.uid() = poster_id OR 
    auth.uid() = executor_id
  );

-- Ensure public read access
DROP POLICY IF EXISTS "Public Read Tasks" ON tasks;
CREATE POLICY "Public Read Tasks" ON tasks FOR SELECT USING (true);


-- ==========================================
-- 2. OFFER ACCEPTANCE FIXES (Poster Side)
-- ==========================================

-- Enable RLS on offers
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- Allow Task Poster to UPDATE offers (Accept/Reject)
DROP POLICY IF EXISTS "Involved Parties Update Offers" ON offers;
CREATE POLICY "Involved Parties Update Offers" ON offers
  FOR UPDATE USING (
    auth.uid() = user_id OR  -- Offer Creator
    EXISTS (                 -- Task Poster
      SELECT 1 FROM tasks 
      WHERE tasks.id = offers.task_id 
      AND tasks.poster_id = auth.uid()
    )
  );

-- Allow Public Read on offers
DROP POLICY IF EXISTS "Public Read Offers" ON offers;
CREATE POLICY "Public Read Offers" ON offers FOR SELECT USING (true);

-- Allow Auth Users to Create Offers
DROP POLICY IF EXISTS "Authenticated Create Offers" ON offers;
CREATE POLICY "Authenticated Create Offers" ON offers FOR INSERT WITH CHECK (auth.uid() = user_id); 


-- ==========================================
-- 3. ATOMIC ACCEPTANCE RPC (Critical Logic)
-- ==========================================

-- This function handles the "Accept Offer" logic atomically and bypasses RLS
CREATE OR REPLACE FUNCTION accept_task_offer(
  p_task_id UUID,
  p_offer_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Runs as admin/owner to bypass RLS
SET search_path = public
AS $$
DECLARE
  v_task_poster_id UUID;
  v_offer_user_id UUID;
BEGIN
  -- Verify Poster
  SELECT poster_id INTO v_task_poster_id FROM tasks WHERE id = p_task_id;
  
  IF v_task_poster_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  -- Get Offer User
  SELECT user_id INTO v_offer_user_id FROM offers WHERE id = p_offer_id;

  -- Update Task
  UPDATE tasks 
  SET status = 'ASSIGNED', executor_id = v_offer_user_id 
  WHERE id = p_task_id;

  -- Accept Offer
  UPDATE offers SET status = 'ACCEPTED' WHERE id = p_offer_id;

  -- Reject Others
  UPDATE offers SET status = 'REJECTED' WHERE task_id = p_task_id AND id != p_offer_id;

  RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;
