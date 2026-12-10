package com.nemouw.specialist.analytics;

import com.nemouw.specialist.discovery.PublicSql;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.core.simple.JdbcClient.StatementSpec;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
class AnalyticsRepository {
    record Counts(long profileViews, long uniqueVisitors, long whatsappClicks) {
        static final Counts ZERO = new Counts(0, 0, 0);
    }

    record DailyCounts(LocalDate eventDate, long profileViews, long uniqueVisitors, long whatsappClicks) {
        Counts counts() {
            return new Counts(profileViews, uniqueVisitors, whatsappClicks);
        }
    }

    /** Unique visitors are distinct hashes of profile views; anonymous events (null hash) never count as unique. */
    private static final String COUNTS = """
            count(*) FILTER (WHERE event_type = 'profile_view') AS profile_views,
            count(DISTINCT visitor_hash) FILTER (WHERE event_type = 'profile_view') AS unique_visitors,
            count(*) FILTER (WHERE event_type = 'whatsapp_click') AS whatsapp_clicks
            """;

    private static final String IN_RANGE = """
            FROM specialist_events
            WHERE specialist_id = :specialistId AND event_date BETWEEN :fromDate AND :toDate
            """;

    private final JdbcClient jdbc;

    AnalyticsRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Optional<UUID> findDiscoverableIdByUsername(String username) {
        return jdbc.sql("""
                        SELECT s.id FROM specialists s
                        JOIN users u ON u.id = s.user_id
                        WHERE s.username = :username AND %s""".formatted(PublicSql.DISCOVERABLE))
                .param("username", username)
                .query(UUID.class)
                .optional();
    }

    void insert(UUID specialistId, AnalyticsEventType type, String visitorHash, LocalDate eventDate) {
        jdbc.sql("""
                        INSERT INTO specialist_events (specialist_id, event_type, visitor_hash, event_date)
                        VALUES (:specialistId, :type, :visitorHash, :eventDate)
                        ON CONFLICT (specialist_id, event_type, visitor_hash, event_date)
                            WHERE visitor_hash IS NOT NULL DO NOTHING""")
                .param("specialistId", specialistId)
                .param("type", type.code())
                .param("visitorHash", visitorHash)
                .param("eventDate", eventDate)
                .update();
    }

    Counts totals(UUID specialistId, AnalyticsRange range) {
        return inRange(jdbc.sql("SELECT " + COUNTS + IN_RANGE), specialistId, range)
                .query(Counts.class).single();
    }

    List<DailyCounts> daily(UUID specialistId, AnalyticsRange range) {
        return inRange(jdbc.sql("SELECT event_date, " + COUNTS + IN_RANGE + "GROUP BY event_date ORDER BY event_date"),
                specialistId, range)
                .query(DailyCounts.class).list();
    }

    private static StatementSpec inRange(StatementSpec sql, UUID specialistId, AnalyticsRange range) {
        return sql.param("specialistId", specialistId)
                .param("fromDate", range.from())
                .param("toDate", range.to());
    }
}