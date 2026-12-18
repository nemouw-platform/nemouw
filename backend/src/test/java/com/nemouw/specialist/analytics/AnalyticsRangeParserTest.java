package com.nemouw.specialist.analytics;

import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.ValidationException;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AnalyticsRangeParserTest {
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 10);

    private static void assertRejectedFields(String start, String end, String... fields) {
        assertThatThrownBy(() -> AnalyticsRangeParser.parse(start, end, TODAY))
                .isInstanceOfSatisfying(ValidationException.class, e ->
                        assertThat(e.fieldErrors()).extracting(FieldError::field).containsExactlyInAnyOrder(fields));
    }

    @Test
    void defaultsToTheLastThirtyDaysEndingToday() {
        assertThat(AnalyticsRangeParser.parse(null, null, TODAY))
                .isEqualTo(new AnalyticsRange(LocalDate.of(2026, 11, 11), TODAY));
    }

    @Test
    void usesThirtyDaysEndingAtAnEndDateGivenAlone() {
        assertThat(AnalyticsRangeParser.parse(null, "2026-11-30", TODAY))
                .isEqualTo(new AnalyticsRange(LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30)));
    }

    @Test
    void runsUntilTodayWhenOnlyAStartDateIsGiven() {
        assertThat(AnalyticsRangeParser.parse("2026-12-01", null, TODAY))
                .isEqualTo(new AnalyticsRange(LocalDate.of(2026, 12, 1), TODAY));
    }

    @Test
    void treatsBlankDatesAsMissing() {
        assertThat(AnalyticsRangeParser.parse(" ", "", TODAY)).isEqualTo(AnalyticsRangeParser.parse(null, null, TODAY));
    }

    @Test
    void acceptsASingleDay() {
        assertThat(AnalyticsRangeParser.parse("2026-12-05", "2026-12-05", TODAY).days())
                .containsExactly(LocalDate.of(2026, 12, 5));
    }

    @Test
    void acceptsExactly366Days() {
        assertThat(AnalyticsRangeParser.parse("2025-12-10", "2026-12-10", TODAY).days()).hasSize(366);
    }

    @Test
    void rejects367Days() {
        assertRejectedFields("2025-12-09", "2026-12-10", "end_date");
    }

    @Test
    void rejectsAStartAfterTheEnd() {
        assertRejectedFields("2026-12-05", "2026-12-01", "start_date");
    }

    @Test
    void reportsEveryMalformedDateAtOnce() {
        assertRejectedFields("12/01/2026", "tomorrow", "start_date", "end_date");
    }

    @Test
    void allowsDatesFarInThePastOrTheFuture() {
        assertThat(AnalyticsRangeParser.parse("2020-01-01", "2020-01-10", TODAY).days()).hasSize(10);
        assertThat(AnalyticsRangeParser.parse("2030-01-01", "2030-01-10", TODAY).days()).hasSize(10);
    }
}