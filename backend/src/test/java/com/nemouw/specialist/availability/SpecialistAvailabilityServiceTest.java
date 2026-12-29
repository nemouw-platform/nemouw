package com.nemouw.specialist.availability;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.availability.SpecialistAvailabilityDtos.SpecialistAvailabilityResponse;
import com.nemouw.specialist.availability.SpecialistAvailabilityDtos.SpecialistAvailabilityWriteRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SpecialistAvailabilityServiceTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");
    private static final UUID AVAILABILITY_ID = UUID.fromString("c61b9f04-82ad-4e37-9d50-3a7f1e6c2b88");
    private static final UUID LOCATION_ID = UUID.fromString("a84f2c17-3b60-4e9d-8c5a-6f1d7b2e9043");

    private final SpecialistAvailabilityRepository availabilities = mock(SpecialistAvailabilityRepository.class);
    private final SpecialistAvailabilityService service = new SpecialistAvailabilityService(availabilities);

    private static SpecialistAvailabilityRow row(String day) {
        return new SpecialistAvailabilityRow(AVAILABILITY_ID, null, day, LocalTime.of(9, 0), LocalTime.of(12, 30));
    }

    @Test
    void shouldAddAvailability() {
        var fields = new AvailabilityFields(LOCATION_ID, WeekDay.MONDAY, LocalTime.of(9, 0), LocalTime.of(12, 30));
        when(availabilities.locationBelongsTo(SPECIALIST_ID, LOCATION_ID)).thenReturn(true);
        when(availabilities.insert(SPECIALIST_ID, fields)).thenReturn(row("monday"));

        SpecialistAvailabilityResponse added = service.add(SPECIALIST_ID,
                new SpecialistAvailabilityWriteRequest(LOCATION_ID, "monday", "09:00", "12:30"));

        assertThat(added).isEqualTo(
                new SpecialistAvailabilityResponse(AVAILABILITY_ID, null, WeekDay.MONDAY, "09:00", "12:30"));
    }

    @Test
    void shouldListInWeekOrder() {
        when(availabilities.findAll(SPECIALIST_ID)).thenReturn(List.of(row("wednesday"), row("friday"), row("monday")));

        List<SpecialistAvailabilityResponse> list = service.list(SPECIALIST_ID);

        assertThat(list).extracting(SpecialistAvailabilityResponse::dayOfWeek)
                .containsExactly(WeekDay.MONDAY, WeekDay.WEDNESDAY, WeekDay.FRIDAY);
    }

    @ParameterizedTest
    @CsvSource({"09:00, 09:00", "12:30, 09:00"})
    void shouldRejectEndThatIsNotAfterStart(String start, String end) {
        var request = new SpecialistAvailabilityWriteRequest(null, "monday", start, end);

        assertThatThrownBy(() -> service.add(SPECIALIST_ID, request)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactly("end_time"));
    }

    @ParameterizedTest
    @CsvSource(nullValues = "null", value = {"null, null, null", "someday, 9am, 25:00", "' ', ' ', ' '"})
    void shouldReportEveryBadField(String day, String start, String end) {
        var request = new SpecialistAvailabilityWriteRequest(null, day, start, end);

        assertThatThrownBy(() -> service.add(SPECIALIST_ID, request)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field")
                        .containsExactlyInAnyOrder("day_of_week", "start_time", "end_time"));
    }

    @Test
    void shouldRejectLocationOfAnotherSpecialist() {
        when(availabilities.locationBelongsTo(SPECIALIST_ID, LOCATION_ID)).thenReturn(false);
        var request = new SpecialistAvailabilityWriteRequest(LOCATION_ID, "monday", "09:00", "12:30");

        assertThatThrownBy(() -> service.add(SPECIALIST_ID, request)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactly("location_id"));

        verify(availabilities, never()).insert(any(), any());
    }

    @Test
    void shouldAnswerNotFoundForUnknownAvailability() {
        when(availabilities.update(any(), any(), any())).thenReturn(Optional.empty());
        when(availabilities.delete(SPECIALIST_ID, AVAILABILITY_ID)).thenReturn(false);
        var request = new SpecialistAvailabilityWriteRequest(null, "monday", "09:00", "12:30");

        assertApiError(() -> service.update(SPECIALIST_ID, AVAILABILITY_ID, request), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.delete(SPECIALIST_ID, AVAILABILITY_ID), ErrorCode.NOT_FOUND);
    }
}
