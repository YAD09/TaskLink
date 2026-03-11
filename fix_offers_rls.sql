-- FIX RLS POLICIES FOR OFFERS TABLE

-- 1. Enable RLS
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing restrictive policies to avoid conflicts
DROP POLICY IF EXISTS "Public Read Offers" ON offers;
DROP POLICY IF EXISTS "Authenticated Create Offers" ON offers;
DROP POLICY IF EXISTS "Involved Parties Update Offers" ON offers;
DROP POLICY IF EXISTS "Creator Delete Offers" ON offers;

-- 3. Policy: Everyone can read offers (simplifies fetching on task page)
CREATE POLICY "Public Read Offers" ON offers
  FOR SELECT USING (true);

-- 4. Policy: Authenticated users can create offers linked to themselves
CREATE POLICY "Authenticated Create Offers" ON offers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 5. Policy: UPDATE ACCESS
--    Allow update if:
--    a) User is the Offer Creator (e.g. to cancel/edit message)
--    b) User is the Task Poster (to ACCEPT/REJECT the offer)
CREATE POLICY "Involved Parties Update Offers" ON offers
  FOR UPDATE USING (
    auth.uid() = user_id OR 
    EXISTS (
      SELECT 1 FROM tasks 
      WHERE tasks.id = offers.task_id 
      AND tasks.poster_id = auth.uid()
    )
  );

-- 6. Policy: DELETE ACCESS
--    Allow Offer Creator to delete their own offer
CREATE POLICY "Creator Delete Offers" ON offers
  FOR DELETE USING (auth.uid() = user_id);
