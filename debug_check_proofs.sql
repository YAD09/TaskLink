-- Check proofs for all tasks to see if ANY data is being saved
SELECT id, title, status, executor_id, proofs FROM tasks ORDER BY created_at DESC LIMIT 5;

-- Check permissions/policies on tasks
SELECT * FROM pg_policies WHERE tablename = 'tasks';
