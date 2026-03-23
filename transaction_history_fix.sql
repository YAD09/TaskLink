-- ═══════════════════════════════════════════════
-- 1. Create Transactions Table (If it doesn't exist)
-- ═══════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'SUCCESS',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own transactions
DROP POLICY IF EXISTS "Users can view their own transactions" ON public.transactions;
CREATE POLICY "Users can view their own transactions" ON public.transactions
FOR SELECT USING (auth.uid() = user_id);

-- Allow users to insert their own transactions (e.g. for Topups)
DROP POLICY IF EXISTS "Users can insert their own transactions" ON public.transactions;
CREATE POLICY "Users can insert their own transactions" ON public.transactions
FOR INSERT WITH CHECK (auth.uid() = user_id);


-- ═══════════════════════════════════════════════
-- 2. Update the Payout RPC to AUTOMATICALLY log transactions
-- ═══════════════════════════════════════════════

CREATE OR REPLACE FUNCTION process_task_payout(p_task_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Essential so it can write to both wallets and write transactions securely
SET search_path = public
AS $$
DECLARE
  v_task RECORD;
  v_commission NUMERIC;
  v_payout NUMERIC;
BEGIN
  -- 1. Lock the task row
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

  -- 7. Log Transaction for Executor (Income)
  INSERT INTO transactions (user_id, type, amount, description, status)
  VALUES (v_task.executor_id, 'PAYMENT_RELEASE', v_payout, 'Payment: ' || v_task.title || ' (5% Platform Fee deducted)', 'SUCCESS');

  -- 8. Log Transaction for Poster (Expense)
  INSERT INTO transactions (user_id, type, amount, description, status)
  VALUES (v_task.poster_id, 'TASK_PAYMENT', -v_task.budget, 'Paid out for task: ' || v_task.title, 'SUCCESS');

  RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;
