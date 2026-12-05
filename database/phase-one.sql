ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS maintenance_mode boolean NOT NULL DEFAULT false;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS client_logo varchar(500);
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE client_logos ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE faqs ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE admin_users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS activation_hash varchar(64);
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS activation_expires_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS admin_users_email_normalized ON admin_users (lower(email));

CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash char(64) PRIMARY KEY,
    user_id integer NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_sessions_expires_at ON admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS admin_auth_limits (
    rate_key char(64) PRIMARY KEY,
    attempts integer NOT NULL,
    starts_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS chatbot_leads (
    id serial PRIMARY KEY,
    name varchar(200) NOT NULL,
    email varchar(255) NOT NULL,
    phone varchar(50),
    project_type text,
    reference_urls text,
    budget text,
    timeline text,
    additional_notes text,
    status varchar(20) NOT NULL DEFAULT 'new',
    notes text,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS planning_projects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name varchar(120) NOT NULL,
    summary varchar(1000) NOT NULL DEFAULT '',
    phase varchar(20) NOT NULL DEFAULT 'idea'
        CHECK (phase IN ('idea','design','development','testing','published')),
    portfolio_slug varchar(200) UNIQUE,
    revision integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS planning_tasks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id uuid NOT NULL REFERENCES planning_projects(id),
    title varchar(150) NOT NULL,
    description varchar(3000) NOT NULL DEFAULT '',
    assignee_id integer REFERENCES admin_users(id) ON DELETE SET NULL,
    due_date date,
    state varchar(20) NOT NULL DEFAULT 'pending'
        CHECK (state IN ('idea','pending','working','blocked','done')),
    created_by varchar(200) NOT NULL,
    updated_by varchar(200) NOT NULL,
    revision integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS planning_tasks_project_id ON planning_tasks (project_id);

CREATE TABLE IF NOT EXISTS planning_keys (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    label varchar(80) NOT NULL,
    token_hash char(64) NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz
);
