package com.nemouw.specialist.analytics;

import org.junit.jupiter.api.Test;

import java.time.*;

import static org.assertj.core.api.Assertions.assertThat;

class AnalyticsCalendarTest {
    private static final ZoneId BEIRUT = ZoneId.of("Asia/Beirut");

    private static AnalyticsCalendar at(String utcInstant) {
        return new AnalyticsCalendar(Clock.fixed(Instant.parse(utcInstant), ZoneOffset.UTC), BEIRUT);
    }

    @Test
    void shouldUseBeirutDayWhenItIsAlreadyTomorrowThere() {
        assertThat(at("2026-12-10T22:30:00Z").today()).isEqualTo(LocalDate.of(2026, 12, 11));
    }

    @Test
    void shouldUseSameDayDuringBeirutDaytime() {
        assertThat(at("2026-12-10T09:00:00Z").today()).isEqualTo(LocalDate.of(2026, 12, 10));
    }
}
