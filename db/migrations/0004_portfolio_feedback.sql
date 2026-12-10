CREATE TABLE IF NOT EXISTS portfolio_feedback (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), submission_id uuid NOT NULL UNIQUE, reference_id text NOT NULL UNIQUE,
 category text NOT NULL CHECK(category IN ('experience','design','bug','idea','content','appreciation')), answers jsonb NOT NULL,
 name text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '', page_path text, device_group text, screenshot text,
 status text NOT NULL DEFAULT 'NEW' CHECK(status IN ('NEW','REVIEW','PLANNED','RESOLVED','SPAM')), priority text NOT NULL DEFAULT 'NORMAL' CHECK(priority IN ('NORMAL','HIGH','URGENT')),
 created_at timestamptz NOT NULL DEFAULT NOW(), updated_at timestamptz NOT NULL DEFAULT NOW(), consented_at timestamptz NOT NULL DEFAULT NOW(),
 CONSTRAINT feedback_screenshot_size CHECK(screenshot IS NULL OR length(screenshot)<=420000)
);
CREATE INDEX IF NOT EXISTS portfolio_feedback_created_idx ON portfolio_feedback(created_at DESC);
CREATE TABLE IF NOT EXISTS portfolio_feedback_activity (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), feedback_id uuid NOT NULL REFERENCES portfolio_feedback(id) ON DELETE CASCADE, event_type text NOT NULL, actor text NOT NULL, detail jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS portfolio_feedback_throttle (key_hash text PRIMARY KEY, bucket_started_at timestamptz NOT NULL, attempts integer NOT NULL);
