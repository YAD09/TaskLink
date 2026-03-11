-- Fix Transactions RLS Policies
-- This script ensures users can see their own transaction history and necessary inserts are allowed.

ALTER TABLE IF EXISTS transactions ENABLE ROW LEVEL SECURITY;

-- 1. Allow users to see only their own transactions
DROP POLICY IF EXISTS "Users can view own transactions" ON transactions;
CREATE POLICY "Users can view own transactions" 
ON transactions FOR SELECT 
USING (auth.uid() = user_id);

-- 2. Allow users to insert transactions only for themselves
DROP POLICY IF EXISTS "Authenticated users can insert transactions" ON transactions;
CREATE POLICY "Authenticated users can insert transactions" 
ON transactions FOR INSERT 
WITH CHECK (auth.role() = 'authenticated' AND user_id = auth.uid());

-- 3. Prevent updates to transactions (they are immutable ledger entries)
DROP POLICY IF EXISTS "Users cannot update transactions" ON transactions;
CREATE POLICY "Users cannot update transactions"
ON transactions FOR UPDATE
USING (false);

-- 4. Prevent deletes to transactions (they are immutable ledger entries)
DROP POLICY IF EXISTS "Users cannot delete transactions" ON transactions;
CREATE POLICY "Users cannot delete transactions"
ON transactions FOR DELETE
USING (false);
