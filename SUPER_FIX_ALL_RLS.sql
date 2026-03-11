-- SUPER ROBUST FINAL FIX: OFFERS & TASKS RLS
-- Run this in your Supabase SQL Editor. It covers all authentication types (Google, GitHub, Email/Password).

-- ==========================================
-- 1. CLEANUP OLD POLICIES (FORCE RESET)
-- ==========================================
-- Offers Table
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Offers" ON offers;
DROP POLICY IF EXISTS "Authenticated Create Offers" ON offers;
DROP POLICY IF EXISTS "Auth Create Offers" ON offers;
DROP POLICY IF EXISTS "Involved Parties Update Offers" ON offers;
DROP POLICY IF EXISTS "Involved Update Offers" ON offers;
DROP POLICY IF EXISTS "Offer Owner Update" ON offers;
DROP POLICY IF EXISTS "Creator Delete Offers" ON offers;
DROP POLICY IF EXISTS "Users can insert their own offers" ON offers;
DROP POLICY IF EXISTS "Givers can update offers for their tasks" ON offers;

-- Tasks Table (Ensure Executor can update)
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Tasks" ON tasks;
DROP POLICY IF EXISTS "Public tasks view" ON tasks;
DROP POLICY IF EXISTS "Auth Create Tasks" ON tasks;
DROP POLICY IF EXISTS "Involved Update Tasks" ON tasks;
DROP POLICY IF EXISTS "Involved Parties Update Task" ON tasks;
DROP POLICY IF EXISTS "Executor Update Task" ON tasks;

-- ==========================================
-- 2. CREATE NEW ROBUST POLICIES
-- ==========================================

-- --- OFFERS POLICIES ---

-- SELECT: Public
CREATE POLICY "Public Select Offers" ON offers FOR SELECT USING (true);

-- INSERT: Authenticated users can insert for themselves
CREATE POLICY "Auth Insert Offers" ON offers FOR INSERT WITH CHECK (auth.uid() = user_id);

-- UPDATE: Creator (to cancel) or Task Poster (to Accept/Reject)
-- Using a simpler Join-based check for Poster to avoid nested RLS issues
CREATE POLICY "Involved Update Offers" ON offers FOR UPDATE 
  USING (
    auth.uid() = user_id OR 
    task_id IN (SELECT id FROM tasks WHERE poster_id = auth.uid())
  )
  WITH CHECK (
    auth.uid() = user_id OR 
    task_id IN (SELECT id FROM tasks WHERE poster_id = auth.uid())
  );

-- DELETE: Creator
CREATE POLICY "Auth Delete Offers" ON offers FOR DELETE USING (auth.uid() = user_id);


-- --- TASKS POLICIES ---

-- SELECT: Public
CREATE POLICY "Public Select Tasks" ON tasks FOR SELECT USING (true);

-- INSERT: Auth posters only
CREATE POLICY "Auth Insert Tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = poster_id);

-- UPDATE: Poster or Executor
-- Crucial: The CHECK clause must also pass for the NEW row status
CREATE POLICY "Involved Update Tasks" ON tasks FOR UPDATE 
  USING (auth.uid() = poster_id OR auth.uid() = executor_id)
  WITH CHECK (auth.uid() = poster_id OR auth.uid() = executor_id);


-- ==========================================
-- 3. FIX ATOMIC ACCEPTANCE (SECURITY DEFINER)
-- ==========================================
-- Force drop to ensure signature match
DROP FUNCTION IF EXISTS accept_task_offer(uuid, uuid);

CREATE OR REPLACE FUNCTION accept_task_offer(
  p_task_id UUID,
  p_offer_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Runs as admin, bypassing all RLS above
SET search_path = public
AS $$
DECLARE
  v_task_poster_id UUID;
  v_offer_user_id UUID;
BEGIN
  -- 1. Identify Poster
  SELECT poster_id INTO v_task_poster_id FROM tasks WHERE id = p_task_id;
  
  IF v_task_poster_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Task not found');
  END IF;

  -- 2. Check Permissions (The caller must be the poster)
  IF v_task_poster_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Only the poster can accept offers');
  END IF;

  -- 3. Identify Candidate
  SELECT user_id INTO v_offer_user_id FROM offers WHERE id = p_offer_id AND task_id = p_task_id;

  IF v_offer_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Offer not found or invalid');
  END IF;

  -- 4. Atomic Update
  -- Assign Executor and Set status to ASSIGNED
  UPDATE tasks 
  SET status = 'ASSIGNED', executor_id = v_offer_user_id 
  WHERE id = p_task_id;

  -- Update Offer status to ACCEPTED
  UPDATE offers SET status = 'ACCEPTED' WHERE id = p_offer_id;

  -- Reject other offers for this task
  UPDATE offers SET status = 'REJECTED' WHERE task_id = p_task_id AND id != p_offer_id;

  RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;


-- ==========================================
-- 4. NEW: DIRECT JOIN RPC (For Testing/Workflow)
-- ==========================================
-- Allows an executor to "Take" an OPEN task directly if you want to bypass offers.
CREATE OR REPLACE FUNCTION take_task_directly(
  p_task_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_poster_id UUID;
  v_current_status TEXT;
BEGIN
  SELECT poster_id, status INTO v_poster_id, v_current_status FROM tasks WHERE id = p_task_id;
  
  IF v_current_status != 'OPEN' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Task is not open');
  END IF;

  IF v_poster_id = auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'You cannot take your own task');
  END IF;

  -- Assign current user as executor
  UPDATE tasks 
  SET status = 'ASSIGNED', executor_id = auth.uid() 
  WHERE id = p_task_id;

  RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;
