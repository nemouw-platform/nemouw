package com.nemouw.specialist.analytics;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;

/** The platform's calendar day (Beirut time), shared by event dedup, ranges and dashboard windows. */
@Component
class AnalyticsCalendar {
    private final Clock clock;
    private final ZoneId zone;

    AnalyticsCalendar(Clock clock, ZoneId platformZone) {
        this.clock = clock;
        this.zone = platformZone;
    }

    LocalDate today() {
        return LocalDate.now(clock.withZone(zone));
    }
}