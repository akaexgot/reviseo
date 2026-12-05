-- Earlier versions admitted only the two founding accounts.
UPDATE admin_users
SET role = 'viewer', is_active = false, activation_hash = NULL, activation_expires_at = NULL
WHERE lower(email) NOT IN ('joaquinrivtir@gmail.com', 'jpablosanval@gmail.com');

UPDATE admin_users SET role = 'owner', is_active = true WHERE lower(email) = 'joaquinrivtir@gmail.com';
UPDATE admin_users SET role = 'admin' WHERE lower(email) = 'jpablosanval@gmail.com';
UPDATE admin_users SET is_active = false WHERE is_active IS NULL;

ALTER TABLE admin_users
    ALTER COLUMN role SET NOT NULL,
    ALTER COLUMN role SET DEFAULT 'viewer',
    ALTER COLUMN is_active SET NOT NULL,
    ADD COLUMN revision integer NOT NULL DEFAULT 1,
    ADD CONSTRAINT admin_users_role_check CHECK (role IN ('owner', 'admin', 'editor', 'viewer')),
    ADD CONSTRAINT admin_users_owner_check CHECK (
        role <> 'owner' OR (lower(email) = 'joaquinrivtir@gmail.com' AND is_active)
    );

CREATE INDEX admin_sessions_user_id ON admin_sessions (user_id);

CREATE TABLE admin_user_events (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id integer NOT NULL REFERENCES admin_users(id),
    user_id integer NOT NULL REFERENCES admin_users(id),
    description text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
