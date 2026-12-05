CREATE TABLE appointments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    day date NOT NULL CHECK (extract(isodow FROM day) BETWEEN 1 AND 5),
    starts_at time NOT NULL CHECK (
        starts_at >= '09:00' AND starts_at < '18:00' AND extract(minute FROM starts_at) IN (0, 30)
        AND extract(second FROM starts_at) = 0
    ),
    contact_name varchar(100) NOT NULL,
    contact_phone varchar(16) NOT NULL CHECK (contact_phone ~ '^\+[1-9][0-9]{7,14}$'),
    channel text NOT NULL CHECK (channel IN ('phone', 'whatsapp')),
    created_at timestamptz NOT NULL DEFAULT now(),
    cancelled_at timestamptz
);

CREATE UNIQUE INDEX appointments_active_slot ON appointments (day, starts_at) WHERE cancelled_at IS NULL;
CREATE INDEX appointments_active_phone ON appointments (contact_phone, day) WHERE cancelled_at IS NULL;

CREATE TABLE appointment_rate_limits (
    rate_key char(64) PRIMARY KEY,
    expires_at timestamptz NOT NULL,
    attempts integer NOT NULL
);
CREATE INDEX appointment_rate_expiry ON appointment_rate_limits (expires_at);
