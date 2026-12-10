package com.nemouw.specialist.analytics;

import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.util.Validator;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;

/**
 * Turns the optional start_date and end_date into a valid range. No dates: the last 30 days ending today.
 * Only end_date: the 30 days ending there. Only start_date: from there until today.
 */
final class AnalyticsRangeParser {
    static final int DEFAULT_DAYS = 30;
    static final int MAX_DAYS = 366;

    private AnalyticsRangeParser() {
    }

    static AnalyticsRange parse(String startDate, String endDate, LocalDate today) {
        Validator v = new Validator();
        LocalDate start = date(v, "start_date", startDate);
        LocalDate end = date(v, "end_date", endDate);
        v.throwIfInvalid();

        LocalDate to = end == null ? today : end;
        LocalDate from = start == null ? to.minusDays(DEFAULT_DAYS - 1L) : start;
        v.check(!from.isAfter(to), FieldErrors.invalidFormat("start_date", "must not be after end_date"));
        v.check(ChronoUnit.DAYS.between(from, to) < MAX_DAYS,
                FieldErrors.invalidFormat("end_date", "range must not exceed " + MAX_DAYS + " days"));
        v.throwIfInvalid();
        return new AnalyticsRange(from, to);
    }

    private static LocalDate date(Validator v, String field, String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return LocalDate.parse(raw.trim());
        } catch (DateTimeParseException e) {
            v.check(false, FieldErrors.invalidFormat(field, "must be a date as YYYY-MM-DD"));
            return null;
        }
    }
}