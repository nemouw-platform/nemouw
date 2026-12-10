package com.nemouw.specialist.management;

import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.query.Pagination;
import com.nemouw.specialist.discovery.PublicSql;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.core.simple.JdbcClient.StatementSpec;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
class ManagedSpecialistRepository {
    /** Null fields mean "any". {@code search} is lowercase text matched literally. */
    record Filter(SpecialistVerificationStatus verificationStatus, UserStatus userStatus, UUID syndicateId,
                  UUID specialtyId, UUID countryId, String search) {

        Filter inSyndicate(UUID id) {
            return new Filter(verificationStatus, userStatus, id, specialtyId, countryId, search);
        }
    }

    private static final String FROM = """
            FROM specialists s
            JOIN users u ON u.id = s.user_id
            JOIN syndicates sy ON sy.id = s.syndicate_id
            """;

    /** Waiting for staff: not yet decided, and the account can be reviewed. */
    private static final String AWAITING_REVIEW = "s.verification_status = 'pending' AND u.status = 'active'";

    private static final String SELECT = """
            SELECT s.id, s.username, u.first_name, u.last_name, s.syndicate_id, s.syndicate_member_number,
                   s.specialty_id, s.verification_status AS verification_status_code, u.status AS user_status_code,
                   (%s) AS is_discoverable,
                   CASE WHEN u.status = 'active'
                        THEN (SELECT count(*) FROM specialist_credentials c
                              WHERE c.specialist_id = s.id AND c.verification_status = 'pending')
                        ELSE 0 END AS pending_credentials_count,
                   s.created_at
            """.formatted(PublicSql.DISCOVERABLE) + FROM;

    private static final String MATCHES = """
            WHERE (CAST(:syndicateId AS uuid) IS NULL OR s.syndicate_id = :syndicateId)
              AND (CAST(:specialtyId AS uuid) IS NULL OR s.specialty_id = :specialtyId)
              AND (CAST(:countryId AS uuid) IS NULL OR sy.country_id = :countryId)
              AND (CAST(:verificationStatus AS text) IS NULL OR s.verification_status = :verificationStatus)
              AND (CAST(:userStatus AS text) IS NULL OR u.status = :userStatus)
              AND (CAST(:search AS text) IS NULL
                   OR strpos(s.username, :search) > 0
                   OR strpos(lower(concat_ws(' ', u.first_name, u.last_name)), :search) > 0
                   OR strpos(lower(s.syndicate_member_number), :search) > 0)
            """;

    private static final String ORDER = """
            ORDER BY (%1$s) DESC,
                     CASE WHEN %1$s THEN s.created_at END ASC,
                     s.created_at DESC, s.id
            """.formatted(AWAITING_REVIEW);

    private final JdbcClient jdbc;

    ManagedSpecialistRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    List<ManagedSpecialistRow> search(Filter filter, Pagination pagination) {
        return bind(jdbc.sql(SELECT + MATCHES + ORDER + "LIMIT :limit OFFSET :offset"), filter)
                .param("limit", pagination.pageSize())
                .param("offset", pagination.offset())
                .query(ManagedSpecialistRow.class).list();
    }

    long count(Filter filter) {
        return bind(jdbc.sql("SELECT count(*) " + FROM + MATCHES), filter)
                .query(Long.class).single();
    }

    private static StatementSpec bind(StatementSpec sql, Filter filter) {
        return sql.param("verificationStatus", filter.verificationStatus() == null ? null : filter.verificationStatus().code())
                .param("userStatus", filter.userStatus() == null ? null : filter.userStatus().code())
                .param("syndicateId", filter.syndicateId())
                .param("specialtyId", filter.specialtyId())
                .param("countryId", filter.countryId())
                .param("search", filter.search());
    }
}