package com.nemouw.syndicate;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

import java.util.UUID;

/** Public lookup for syndicate reference data. */
@Service
public class SyndicateLookup {
    private final JdbcClient jdbc;

    SyndicateLookup(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public boolean exists(UUID id) {
        return jdbc.sql("SELECT EXISTS (SELECT 1 FROM syndicates WHERE id = :id)")
                .param("id", id)
                .query(Boolean.class)
                .single();
    }
}