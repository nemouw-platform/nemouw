-- V15: profile view and WhatsApp click events behind the specialist analytics

CREATE TABLE specialist_events (
                                   id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                                   specialist_id uuid        NOT NULL REFERENCES specialists (id) ON DELETE CASCADE,
                                   event_type    text        NOT NULL CHECK (event_type IN ('profile_view', 'whatsapp_click')),
                                   visitor_hash  text        CHECK (visitor_hash ~ '^[0-9a-f]{64}$'),
                                   event_date    date        NOT NULL,
                                   created_at    timestamptz NOT NULL DEFAULT now()
);

-- One event per specialist, visitor, type and day. Anonymous events (no visitor) are never deduplicated.
CREATE UNIQUE INDEX uq_specialist_events_visitor_day
    ON specialist_events (specialist_id, event_type, visitor_hash, event_date)
    WHERE visitor_hash IS NOT NULL;

CREATE INDEX idx_specialist_events_range ON specialist_events (specialist_id, event_date);