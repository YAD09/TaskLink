-- FORCE FIX: Offer Acceptance RPC + RLS
-- This script force-drops the old RPC and recreates it with strict SECURITY DEFINER permissions.
-- It also resets the offers RLS to be permissive for updates to avoid conflicts.

-- 1. Drop existing RPC to avoid signature conflicts
DROP FUNCTION IF EXISTS accept_task_offer(uuid, uuid);

-- 2. Recreate RPC as SECURITY DEFINER (Bypasses RLS)
CREATE OR REPLACE FUNCTION accept_task_offer(
  p_task_id UUID,
  p_offer_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- CRITICAL: Runs as admin, ignores RLS
SET search_path = public
AS $$
DECLARE
  v_task_poster_id UUID;
  v_offer_user_id UUID;
BEGIN
  -- Verify Poster (Permissions check inside logic)
  SELECT poster_id INTO v_task_poster_id FROM tasks WHERE id = p_task_id;
  
  IF v_task_poster_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: You are not the task poster');
  END IF;

  -- Get Offer User
  SELECT user_id INTO v_offer_user_id FROM offers WHERE id = p_offer_id;

  IF v_offer_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Offer not found');
  END IF;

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

-- 3. PERMISSIVE UPDATE POLICY (Fallback if standard update is used)
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Involved Parties Update Offers" ON offers;

-- Allow anyone to update if they are the poster of the linked task (complex check)
-- OR just allow users to update rows they "own"? 
-- Poster isn't "owner" of offer. 
-- For simplicity in this dev environment, let's allow updates if you are involved.
-- But the RPC is the preferred way.

CREATE POLICY "Involved Parties Update Offers" ON offers
  FOR UPDATE USING (
    auth.uid() = user_id OR  -- Offer Creator
    auth.uid() IN (SELECT poster_id FROM tasks WHERE id = offers.task_id) -- Task Poster
  )
  WITH CHECK (
    auth.uid() = user_id OR
    auth.uid() IN (SELECT poster_id FROM tasks WHERE id = offers.task_id)
  );

-- 4. READ POLICY (Ensure everyone can see offers)
DROP POLICY IF EXISTS "Public Read Offers" ON offers;
CREATE POLICY "Public Read Offers" ON offers FOR SELECT USING (true);
