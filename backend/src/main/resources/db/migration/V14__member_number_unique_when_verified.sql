ALTER TABLE specialists DROP CONSTRAINT uq_specialists_syndicate_member;

CREATE UNIQUE INDEX uq_specialists_verified_member
    ON specialists (syndicate_id, syndicate_member_number)
    WHERE verification_status = 'active';