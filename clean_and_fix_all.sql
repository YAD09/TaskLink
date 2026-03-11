-- CONSOLIDATED CLEANUP & FIX SCRIPT
-- Run this to clean up duplicate policies and fix all permission issues.

-- ==========================================
-- 1. TASKS TABLE CLEANUP
-- ==========================================
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies to remove duplicates/conflicts
DROP POLICY IF EXISTS "Auth users create tasks" ON tasks;
DROP POLICY IF EXISTS "Creators/Executors update tasks" ON tasks;
DROP POLICY IF EXISTS "Involved Parties Update Task" ON tasks; -- The duplicate
DROP POLICY IF EXISTS "Executor Update Task" ON tasks;
DROP POLICY IF EXISTS "Public Read Tasks" ON tasks;
DROP POLICY IF EXISTS "Public tasks view" ON tasks;
DROP POLICY IF EXISTS "Tasks are viewable by everyone" ON tasks;

-- Re-create Clean Policies
CREATE POLICY "Public Read Tasks" ON tasks FOR SELECT USING (true);

CREATE POLICY "Auth Create Tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = poster_id);

CREATE POLICY "Involved Update Tasks" ON tasks FOR UPDATE 
  USING (auth.uid() = poster_id OR auth.uid() = executor_id)
  WITH CHECK (auth.uid() = poster_id OR auth.uid() = executor_id);


-- ==========================================
-- 2. OFFERS TABLE CLEANUP
-- ==========================================
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies
DROP POLICY IF EXISTS "Public Read Offers" ON offers;
DROP POLICY IF EXISTS "Authenticated Create Offers" ON offers;
DROP POLICY IF EXISTS "Involved Parties Update Offers" ON offers;
DROP POLICY IF EXISTS "Offer Owner Update" ON offers;

-- Re-create Clean Policies
CREATE POLICY "Public Read Offers" ON offers FOR SELECT USING (true);

CREATE POLICY "Auth Create Offers" ON offers FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow Offer Creator OR Task Poster to update offers (Accept/Reject)
CREATE POLICY "Involved Update Offers" ON offers FOR UPDATE 
  USING (
    auth.uid() = user_id OR 
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = offers.task_id AND tasks.poster_id = auth.uid())
  )
  WITH CHECK (
    auth.uid() = user_id OR 
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = offers.task_id AND tasks.poster_id = auth.uid())
  );


-- ==========================================
-- 3. FIX ACCEPTANCE RPC (SECURITY DEFINER)
-- ==========================================
DROP FUNCTION IF EXISTS accept_task_offer(uuid, uuid);

CREATE OR REPLACE FUNCTION accept_task_offer(
  p_task_id UUID,
  p_offer_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Runs as admin, ignores RLS
SET search_path = public
AS $$
DECLARE
  v_task_poster_id UUID;
  v_offer_user_id UUID;
BEGIN
  -- Verify Requestor is Poster
  SELECT poster_id INTO v_task_poster_id FROM tasks WHERE id = p_task_id;
  
  IF v_task_poster_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  -- Get Offer Details
  SELECT user_id INTO v_offer_user_id FROM offers WHERE id = p_offer_id;
  
  IF v_offer_user_id IS NULL THEN
     RETURN jsonb_build_object('success', false, 'error', 'Offer not found');
  END IF;

  -- Update Task (Assign Executor)
  UPDATE tasks 
  SET status = 'ASSIGNED', executor_id = v_offer_user_id 
  WHERE id = p_task_id;

  -- Update Offers (Accept/Reject)
  UPDATE offers SET status = 'ACCEPTED' WHERE id = p_offer_id;
  UPDATE offers SET status = 'REJECTED' WHERE task_id = p_task_id AND id != p_offer_id;

  RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;
