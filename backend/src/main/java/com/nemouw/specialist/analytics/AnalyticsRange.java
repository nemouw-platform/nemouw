package com.nemouw.specialist.analytics;

import java.time.LocalDate;
import java.util.List;

/** An inclusive range of calendar days. */
record AnalyticsRange(LocalDate from, LocalDate to) {

    /** The last {@code days} days, including {@code today}. */
    static AnalyticsRange lastDays(int days, LocalDate today) {
        return new AnalyticsRange(today.minusDays(days - 1L), today);
    }

    List<LocalDate> days() {
        return from.datesUntil(to.plusDays(1)).toList();
    }
}