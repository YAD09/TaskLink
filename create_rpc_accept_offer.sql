-- Create a stored procedure (RPC) to handle Offer Acceptance atomically
-- This ensures that:
-- 1. Task status updates to ASSIGNED
-- 2. Executor ID is set
-- 3. Selected Offer is ACCEPTED
-- 4. All other offers are REJECTED
-- 5. It runs inside a transaction (all or nothing)
-- 6. It bypasses RLS for these specific updates (SECURITY DEFINER)

CREATE OR REPLACE FUNCTION accept_task_offer(
  p_task_id UUID,
  p_offer_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Runs with permissions of the creator (postgres/admin), bypassing RLS
SET search_path = public -- Security best practice
AS $$
DECLARE
  v_task_poster_id UUID;
  v_offer_user_id UUID;
  v_offer_price NUMERIC;
  v_result JSONB;
BEGIN
  -- 1. Verify that the current user is the properties' Task Poster
  SELECT poster_id INTO v_task_poster_id
  FROM tasks
  WHERE id = p_task_id;

  IF v_task_poster_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Task not found');
  END IF;

  IF v_task_poster_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: You are not the task poster');
  END IF;

  -- 2. Get Offer Details
  SELECT user_id, price INTO v_offer_user_id, v_offer_price
  FROM offers
  WHERE id = p_offer_id AND task_id = p_task_id;

  IF v_offer_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Offer not found for this task');
  END IF;

  -- 3. Perform Updates Transactionally
  
  -- Update Task
  UPDATE tasks
  SET 
    status = 'ASSIGNED',
    executor_id = v_offer_user_id
  WHERE id = p_task_id;

  -- Accept the selected offer
  UPDATE offers
  SET status = 'ACCEPTED'
  WHERE id = p_offer_id;

  -- Reject all other offers for this task
  UPDATE offers
  SET status = 'REJECTED'
  WHERE task_id = p_task_id AND id != p_offer_id;

  -- 4. Return Success
  RETURN jsonb_build_object(
    'success', true, 
    'message', 'Offer accepted successfully',
    'task_id', p_task_id,
    'executor_id', v_offer_user_id
  );

EXCEPTION WHEN OTHERS THEN
  -- Rollback happens automatically on error
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;
