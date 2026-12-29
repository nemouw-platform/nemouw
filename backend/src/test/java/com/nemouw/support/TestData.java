package com.nemouw.support;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.UUID;

/** Creates the few records an integration test starts from. */
public class TestData {
    public static final String PASSWORD = "mauve otter lantern quartz";

    public record TestUser(UUID id, String email) {
    }

    private final JdbcClient jdbc;
    private final PasswordEncoder passwords;

    TestData(JdbcClient jdbc, PasswordEncoder passwords) {
        this.jdbc = jdbc;
        this.passwords = passwords;
    }

    public void clearDatabase() {
        jdbc.sql("TRUNCATE users, syndicates, specialties, countries, media, media_purge_queue CASCADE").update();
    }

    /** An active account that can log in with {@link #PASSWORD}. */
    public TestUser createUser(String role) {
        String email = role + "-" + UUID.randomUUID() + "@clinicmail.org";
        UUID id = jdbc.sql("""
                        INSERT INTO users (role_id, first_name, last_name, status)
                        SELECT id, 'Amira', 'Haddad', 'active' FROM user_roles WHERE code = :role
                        RETURNING id""")
                .param("role", role).query(UUID.class).single();
        jdbc.sql("""
                        INSERT INTO user_identifiers (user_id, identifier_type, identifier, is_primary, verified_at)
                        VALUES (:id, 'email', :email, true, now())""")
                .param("id", id).param("email", email).update();
        jdbc.sql("INSERT INTO user_passwords (user_id, password_hash) VALUES (:id, :hash)")
                .param("id", id).param("hash", passwords.encode(PASSWORD)).update();
        return new TestUser(id, email);
    }

    /** A syndicate with its own specialty, since a country has one syndicate per specialty. */
    public UUID createSyndicate() {
        UUID country = jdbc.sql("""
                        INSERT INTO countries (name, iso_code, currency_code, phone_code)
                        VALUES ('Lebanon', 'LB', 'LBP', '+961')
                        ON CONFLICT (iso_code) DO UPDATE SET name = EXCLUDED.name
                        RETURNING id""")
                .query(UUID.class).single();
        String code = "specialty_" + UUID.randomUUID().toString().replace('-', '_');
        UUID specialty = jdbc.sql("INSERT INTO specialties (code, name, label) VALUES (:code, :code, :code) RETURNING id")
                .param("code", code).query(UUID.class).single();
        return jdbc.sql("""
                        INSERT INTO syndicates (name, specialty_id, country_id, contact_email)
                        VALUES ('Order of Physiotherapists', :specialty, :country, 'office@syndicate.org')
                        RETURNING id""")
                .param("specialty", specialty).param("country", country).query(UUID.class).single();
    }

    public TestUser createStaffOf(UUID syndicateId) {
        TestUser staff = createUser("syndicate_staff");
        jdbc.sql("INSERT INTO syndicate_staff (syndicate_id, user_id) VALUES (:syndicate, :user)")
                .param("syndicate", syndicateId).param("user", staff.id()).update();
        return staff;
    }
}
