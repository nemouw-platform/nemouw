package com.nemouw.specialist.discovery;

import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import com.nemouw.common.time.PlatformTime;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;

class SearchSqlTest {
    private static final LocalDateTime NOW = LocalDateTime.of(2026, 11, 12, 10, 0);

    private static void assertDay(String instant, LocalDate date) {
        PlatformTime clock = new PlatformTime(Clock.fixed(Instant.parse(instant), ZoneId.of("UTC")), ZoneId.of("Asia/Beirut"));
        SearchSql.Query q = SearchSql.build(SearchParamsParser.parse(new LinkedMultiValueMap<>()), clock.now());

        assertThat(q.params()).containsEntry("today", date);
    }

    private static SearchSql.Query build(String... kv) {
        MultiValueMap<String, String> m = new LinkedMultiValueMap<>();
        for (int i = 0; i < kv.length; i += 2) m.add(kv[i], kv[i + 1]);
        return SearchSql.build(SearchParamsParser.parse(m), NOW);
    }

    @Test
    void shouldAlwaysRestrictToDiscoverableSpecialists() {
        SearchSql.Query q = build();

        assertThat(q.dataSql()).contains("u.status = 'active'").contains("s.verification_status = 'active'");
        assertThat(q.countSql()).contains("u.status = 'active'");
    }

    @Test
    void shouldBindValuesInsteadOfInliningThem() {
        SearchSql.Query q = build("filter[last_name]", "x'; drop table users;--");

        assertThat(q.dataSql()).doesNotContain("drop table");
        assertThat(q.params().values()).anyMatch(v -> v.toString().contains("drop table"));
    }

    @Test
    void shouldKeepSpecialistsWithoutLocationsWhenNoPlaceIsGiven() {
        assertThat(build().countSql().split("LEFT JOIN LATERAL", -1)).hasSize(3);
        assertThat(build().countSql()).doesNotContain("\nJOIN LATERAL");
    }

    @Test
    void shouldMatchPlaceDaysAndHoursOnSameLocation() {
        SearchSql.Query q = build("location", "beirut", "available_days", "monday,tuesday",
                "available_from", "09:00", "available_to", "12:00");

        assertThat(q.countSql()).contains("\nJOIN LATERAL").contains("w.day_of_week IN (:availDays)")
                .contains("w.end_time > CAST(:availFrom AS time)").contains("w.start_time < CAST(:availTo AS time)")
                .contains("w.location_id = l.id OR w.location_id IS NULL");
        assertThat(q.params()).containsEntry("availDays", java.util.List.of("monday", "tuesday"));
    }

    @Test
    void shouldEndExplicitSortWithTieBreaker() {
        String sql = build("sort", "-years_of_experience").dataSql();

        assertThat(sql).contains("s.years_of_experience DESC NULLS LAST").contains("s.id");
    }

    @Test
    void shouldUseBeirutDateForToday() {
        // spring: 22:00Z on Mar 28 is 01:00 on Sunday Mar 29 (00:00 to 00:59 never shows)
        assertDay("2026-03-28T21:59:59Z", LocalDate.of(2026, 3, 28));
        assertDay("2026-03-28T22:00:00Z", LocalDate.of(2026, 3, 29));
        // autumn: 23:30 on Saturday Oct 24 happens twice and stays Saturday both times
        assertDay("2026-10-24T20:30:00Z", LocalDate.of(2026, 10, 24));
        assertDay("2026-10-24T21:30:00Z", LocalDate.of(2026, 10, 24));
        assertDay("2026-10-24T22:00:00Z", LocalDate.of(2026, 10, 25));
    }
}
