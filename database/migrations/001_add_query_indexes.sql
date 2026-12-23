-- Adds indexes only. No columns or data are changed. Safe to run more than once.
BEGIN;
CREATE INDEX IF NOT EXISTS idx_user_subjects_subject ON user_subjects (subject_id);
CREATE INDEX IF NOT EXISTS idx_topic_progress_topic ON topic_progress (topic_id);
CREATE INDEX IF NOT EXISTS idx_topic_progress_review ON topic_progress (user_id, next_review_at);
CREATE INDEX IF NOT EXISTS idx_notes_user_updated ON notes (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_topic ON notes (topic_id);
CREATE INDEX IF NOT EXISTS idx_study_plans_user ON study_plans (user_id);
CREATE INDEX IF NOT EXISTS idx_study_tasks_plan_date ON study_tasks (study_plan_id, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_study_tasks_topic ON study_tasks (topic_id);
COMMIT;
