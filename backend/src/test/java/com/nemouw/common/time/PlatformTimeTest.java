package com.nemouw.common.time;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.TimeZone;

import static org.assertj.core.api.Assertions.assertThat;

class PlatformTimeTest {
    private static final ZoneId BEIRUT = ZoneId.of("Asia/Beirut");

    private static PlatformTime at(String instant) {
        return new PlatformTime(Clock.fixed(Instant.parse(instant), ZoneId.of("UTC")), BEIRUT);
    }

    @Test
    void shouldGiveBeirutTimeInWinterAndSummer() {
        assertThat(at("2026-01-15T10:00:00Z").now()).isEqualTo(LocalDateTime.of(2026, 1, 15, 12, 0));
        assertThat(at("2026-07-15T09:00:00Z").now()).isEqualTo(LocalDateTime.of(2026, 7, 15, 12, 0));
    }

    @Test
    void shouldIgnoreMachineTimeZone() {
        TimeZone original = TimeZone.getDefault();
        try {
            TimeZone.setDefault(TimeZone.getTimeZone("Pacific/Kiritimati"));

            assertThat(at("2026-01-15T10:00:00Z").now()).isEqualTo(LocalDateTime.of(2026, 1, 15, 12, 0));
        } finally {
            TimeZone.setDefault(original);
        }
    }
}
