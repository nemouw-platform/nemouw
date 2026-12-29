package com.nemouw.specialist.availability;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.LocalTime;

import static org.assertj.core.api.Assertions.assertThat;

class ClockTimeTest {

    @ParameterizedTest
    @CsvSource({
            "09:30, 9,  30",
            "00:00, 0,  0",
            "23:59, 23, 59",
            "12:00, 12, 0",
            "00:01, 0,  1",
            "12:59, 12, 59",
            "13:00, 13, 0"
    })
    void shouldParse24HourTime(String text, int hour, int minute) {
        assertThat(ClockTime.parse(text)).isEqualTo(LocalTime.of(hour, minute));
    }

    @ParameterizedTest
    @ValueSource(strings = {" 09:30 ", "\t09:30\n", "09:30   "})
    void shouldTrimSurroundingWhitespace(String text) {
        assertThat(ClockTime.parse(text)).isEqualTo(LocalTime.of(9, 30));
    }

    @ParameterizedTest
    @CsvSource({
            "9,  5,  09:05",
            "0,  0,  00:00",
            "23, 59, 23:59",
            "12, 0,  12:00"
    })
    void shouldFormatWithZeroPadding(int hour, int minute, String expected) {
        assertThat(ClockTime.format(LocalTime.of(hour, minute))).isEqualTo(expected);
    }

    @ParameterizedTest
    @ValueSource(strings = {"24:00", "24:01", "12:60", "23:60", "99:99"})
    void shouldRejectHourAndMinutePastTheLimits(String text) {
        assertThat(ClockTime.parse(text)).isNull();
    }

    @Test
    void shouldReturnNullForNull() {
        assertThat(ClockTime.parse(null)).isNull();
    }

    @ParameterizedTest
    @ValueSource(strings = {"09:30:00", "9:30 PM", "09:30 AM", "0930", "T09:30", "09-30", "09.30", "09,30"})
    void shouldRejectOtherTimeFormats(String text) {
        assertThat(ClockTime.parse(text)).isNull();
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "   ", "\t", "\n"})
    void shouldRejectEmptyAndBlank(String text) {
        assertThat(ClockTime.parse(text)).isNull();
    }
}
