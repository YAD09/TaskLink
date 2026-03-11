-- 1. Create Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewee_id UUID REFERENCES users(id) ON DELETE CASCADE,
    rating FLOAT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(task_id, reviewer_id) -- One review per task per person
);

-- 2. Add columns to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS rating FLOAT DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS reviews_count INT DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS tasks_completed INT DEFAULT 0;

-- 3. Enable RLS
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- 4. Policies
CREATE POLICY "Public view reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Auth submit reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

-- 5. Helper function to recalculate rating (Alternative to trigger if logic is in API)
-- For now we rely on the API logic provided in submitReview.
