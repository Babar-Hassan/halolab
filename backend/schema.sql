-- Serialize setup when several app instances start together.
SELECT pg_advisory_xact_lock(131336, 1);
CREATE SCHEMA IF NOT EXISTS halolab;
REVOKE ALL ON SCHEMA halolab FROM PUBLIC;

CREATE TABLE IF NOT EXISTS halolab.users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_salt text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Accounts that already existed stay verified (the default); new sign-ups insert FALSE until the emailed link is used.
ALTER TABLE halolab.users
  ADD COLUMN IF NOT EXISTS email_verified boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS verify_token_hash text,
  ADD COLUMN IF NOT EXISTS verify_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS verify_attempts integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS halolab.login_sessions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES halolab.users(id),
  token_hash text UNIQUE,
  logged_in_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  logged_out_at timestamptz
);
CREATE INDEX IF NOT EXISTS login_sessions_by_user ON halolab.login_sessions(user_id, logged_in_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS halolab.submissions (
  kind text NOT NULL CHECK (kind IN ('contact', 'referral')),
  request_key text NOT NULL,
  payload jsonb NOT NULL,
  user_id integer REFERENCES halolab.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, request_key)
);

-- Only new contact requests are queued; existing and imported submissions keep NULL here.
ALTER TABLE halolab.submissions
  ADD COLUMN IF NOT EXISTS confirmation_due_at timestamptz,
  ADD COLUMN IF NOT EXISTS confirmation_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS confirmation_failed_at timestamptz,
  ADD COLUMN IF NOT EXISTS owner_notification_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS owner_notification_failed_at timestamptz;
CREATE INDEX IF NOT EXISTS due_contact_confirmations ON halolab.submissions (confirmation_due_at, request_key)
  WHERE kind = 'contact' AND confirmation_due_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS halolab.newsletter_subscribers (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Only the server connection and the project owner need access to these records.
ALTER TABLE halolab.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE halolab.login_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE halolab.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE halolab.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE VIEW halolab.contact_inquiries WITH (security_invoker = true) AS
SELECT s.created_at, u.email AS account_email,
       s.payload->>'firstName' AS first_name, s.payload->>'lastName' AS last_name,
       s.payload->>'email' AS company_email, s.payload->>'phone' AS phone,
       s.payload->>'project' AS project, s.payload->>'budget' AS budget,
       CASE WHEN s.confirmation_sent_at IS NOT NULL THEN 'sent'
            WHEN s.confirmation_failed_at IS NOT NULL THEN 'rejected'
            WHEN s.confirmation_due_at IS NOT NULL THEN 'queued' END AS confirmation_status,
       s.confirmation_sent_at,
       CASE WHEN s.owner_notification_sent_at IS NOT NULL THEN 'sent'
            WHEN s.owner_notification_failed_at IS NOT NULL THEN 'rejected'
            WHEN s.confirmation_due_at IS NOT NULL THEN 'queued' END AS owner_notification_status
FROM halolab.submissions AS s LEFT JOIN halolab.users AS u ON u.id = s.user_id
WHERE s.kind = 'contact';

CREATE OR REPLACE VIEW halolab.login_activity WITH (security_invoker = true) AS
SELECT u.email, s.logged_in_at, s.logged_out_at, s.expires_at
FROM halolab.login_sessions AS s JOIN halolab.users AS u ON u.id = s.user_id;
