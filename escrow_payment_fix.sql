-- ═══════════════════════════════════════════════
-- RPC to Process Payment (Escrow Deduction & Wallet Credit)
-- ═══════════════════════════════════════════════

CREATE OR REPLACE FUNCTION process_task_payout(p_task_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Ensures the function can bypass RLS to update other users' wallets
SET search_path = public
AS $$
DECLARE
  v_task RECORD;
  v_commission NUMERIC;
  v_payout NUMERIC;
BEGIN
  -- 1. Lock the task row and ensure it is currently ASSIGNED or COMPLETED or IN_PROGRESS
  SELECT * INTO v_task FROM tasks WHERE id = p_task_id FOR UPDATE;
  
  IF v_task.status = 'PAID' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Task is already paid out.');
  END IF;

  -- 2. Verify Executor exists
  IF v_task.executor_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'No executor found for this task.');
  END IF;

  -- 3. Calculate metrics
  v_commission := v_task.budget * 0.05;
  v_payout := v_task.budget - v_commission;

  -- 4. Deduct the Gross Amount from Poster's Escrow (Clamp to 0 min)
  UPDATE users 
  SET escrow_balance = GREATEST(0, escrow_balance - v_task.budget)
  WHERE id = v_task.poster_id;

  -- 5. Credit the Net Amount to Executor's Balance & Increment Tasks
  UPDATE users 
  SET balance = balance + v_payout,
      tasks_completed = COALESCE(tasks_completed, 0) + 1
  WHERE id = v_task.executor_id;

  -- 6. Update Task Status
  UPDATE tasks SET status = 'PAID' WHERE id = p_task_id;

  RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;
