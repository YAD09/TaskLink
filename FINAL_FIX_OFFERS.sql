-- FINAL CONSOLIDATED FIX FOR OFFERS & ACCEPTANCE
-- This script cleans up all policies and recreates the atomic RPC.

-- ==========================================
-- 1. OFFERS TABLE CLEANUP & POLICIES
-- ==========================================
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- Drop all possible existing policies to avoid conflicts
DROP POLICY IF EXISTS "Public Read Offers" ON offers;
DROP POLICY IF EXISTS "Authenticated Create Offers" ON offers;
DROP POLICY IF EXISTS "Involved Parties Update Offers" ON offers;
DROP POLICY IF EXISTS "Involved Update Offers" ON offers;
DROP POLICY IF EXISTS "Offer Owner Update" ON offers;
DROP POLICY IF EXISTS "Creator Delete Offers" ON offers;

-- SELECT: Everyone can view offers (required for the task detail page)
CREATE POLICY "Public Read Offers" ON offers
  FOR SELECT USING (true);

-- INSERT: Authenticated users can create offers only for themselves
CREATE POLICY "Auth Create Offers" ON offers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- UPDATE: Creators can cancel/edit OR Task Posters can accept/reject
CREATE POLICY "Involved Update Offers" ON offers
  FOR UPDATE 
  USING (
    auth.uid() = user_id OR 
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = offers.task_id AND tasks.poster_id = auth.uid())
  )
  WITH CHECK (
    auth.uid() = user_id OR 
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = offers.task_id AND tasks.poster_id = auth.uid())
  );

-- DELETE: Offer creators can remove their own offers
CREATE POLICY "Creator Delete Offers" ON offers
  FOR DELETE USING (auth.uid() = user_id);


-- ==========================================
-- 2. ATOMIC ACCEPTANCE RPC (SECURITY DEFINER)
-- ==========================================
-- Force drop old versions with different signatures if any
DROP FUNCTION IF EXISTS accept_task_offer(uuid, uuid);

CREATE OR REPLACE FUNCTION accept_task_offer(
  p_task_id UUID,
  p_offer_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Runs as admin to bypass RLS
SET search_path = public
AS $$
DECLARE
  v_task_poster_id UUID;
  v_offer_user_id UUID;
BEGIN
  -- 1. Verify Caller is the Poster
  SELECT poster_id INTO v_task_poster_id 
  FROM tasks 
  WHERE id = p_task_id;
  
  IF v_task_poster_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Task not found');
  END IF;

  IF v_task_poster_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Only the poster can accept offers');
  END IF;

  -- 2. Get the user belonging to the offer
  SELECT user_id INTO v_offer_user_id 
  FROM offers 
  WHERE id = p_offer_id AND task_id = p_task_id;
  
  IF v_offer_user_id IS NULL THEN
     RETURN jsonb_build_object('success', false, 'error', 'Offer not found or not linked to this task');
  END IF;

  -- 3. Perform Updates (Atomic)
  
  -- Update Task: Status and Executor
  UPDATE tasks 
  SET status = 'ASSIGNED', executor_id = v_offer_user_id 
  WHERE id = p_task_id;

  -- Update Selected Offer: ACCEPTED
  UPDATE offers 
  SET status = 'ACCEPTED' 
  WHERE id = p_offer_id;

  -- Update Other Offers: REJECTED
  UPDATE offers 
  SET status = 'REJECTED' 
  WHERE task_id = p_task_id AND id != p_offer_id;

  RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;
