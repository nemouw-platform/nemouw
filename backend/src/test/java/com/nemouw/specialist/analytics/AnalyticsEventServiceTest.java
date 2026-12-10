package com.nemouw.specialist.analytics;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsEventRequest;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class AnalyticsEventServiceTest {
    private static final UUID SPECIALIST = UUID.fromString("5d1c7a20-8b34-4e9f-a6c1-2f0e9d3b7a48");
    private static final String VISITOR = "b7e2c9a4-51d3-4f08-9a6e-3c1d8f20e5b7";
    private static final LocalDate TODAY = LocalDate.of(2026, 10, 24);

    private final AnalyticsRepository analytics = mock(AnalyticsRepository.class);
    private final VisitorHasher hasher = new VisitorHasher(props());
    private final AnalyticsCalendar calendar = new AnalyticsCalendar(fixedClock(), ZoneId.of("Asia/Beirut"));
    private final AnalyticsEventService service = new AnalyticsEventService(analytics, hasher, calendar);

    private void givenDiscoverable() {
        when(analytics.findDiscoverableIdByUsername("dr.jane")).thenReturn(Optional.of(SPECIALIST));
    }

    private void assertRejectedFields(AnalyticsEventRequest req, String... fields) {
        assertThatThrownBy(() -> service.record("dr.jane", req))
                .isInstanceOfSatisfying(ValidationException.class, e ->
                        assertThat(e.fieldErrors()).extracting(FieldError::field).containsExactlyInAnyOrder(fields));
        verifyNoInteractions(analytics);
    }

    @Test
    void storesTheEventWithAHashedVisitorAndTodaysBeirutDate() {
        givenDiscoverable();

        service.record("dr.jane", new AnalyticsEventRequest("profile_view", VISITOR));

        verify(analytics).insert(SPECIALIST, AnalyticsEventType.PROFILE_VIEW, hasher.hash(VISITOR), TODAY);
    }

    @Test
    void storesAWhatsappClick() {
        givenDiscoverable();

        service.record("dr.jane", new AnalyticsEventRequest("whatsapp_click", VISITOR));

        verify(analytics).insert(SPECIALIST, AnalyticsEventType.WHATSAPP_CLICK, hasher.hash(VISITOR), TODAY);
    }

    @Test
    void storesAnAnonymousEventWithoutAHash() {
        givenDiscoverable();

        service.record("dr.jane", new AnalyticsEventRequest("profile_view", null));

        verify(analytics).insert(SPECIALIST, AnalyticsEventType.PROFILE_VIEW, null, TODAY);
    }

    @Test
    void looksUpTheUsernameTrimmedAndLowercased() {
        givenDiscoverable();

        service.record("  Dr.Jane ", new AnalyticsEventRequest("profile_view", null));

        verify(analytics).insert(SPECIALIST, AnalyticsEventType.PROFILE_VIEW, null, TODAY);
    }

    @Test
    void answersNotFoundForASpecialistWhoIsNotDiscoverableWithoutStoring() {
        assertApiError(() -> service.record("dr.jane", new AnalyticsEventRequest("profile_view", VISITOR)),
                ErrorCode.NOT_FOUND);
        verify(analytics, never()).insert(any(), any(), anyString(), any());
    }

    @Test
    void requiresAnEventType() {
        assertRejectedFields(new AnalyticsEventRequest(null, VISITOR), "event_type");
    }

    @Test
    void rejectsAnUnknownEventType() {
        assertRejectedFields(new AnalyticsEventRequest("page_scroll", VISITOR), "event_type");
    }

    @Test
    void rejectsAVisitorIdThatIsTooShortOrHasForbiddenCharacters() {
        assertRejectedFields(new AnalyticsEventRequest("profile_view", "short"), "visitor_id");
        assertRejectedFields(new AnalyticsEventRequest("profile_view", "has spaces in it!!"), "visitor_id");
    }

    @Test
    void rejectsAVisitorIdLongerThan64Characters() {
        assertRejectedFields(new AnalyticsEventRequest("profile_view", "a".repeat(65)), "visitor_id");
    }

    @Test
    void reportsEveryBadFieldAtOnce() {
        assertRejectedFields(new AnalyticsEventRequest("nope", "x"), "event_type", "visitor_id");
    }
}