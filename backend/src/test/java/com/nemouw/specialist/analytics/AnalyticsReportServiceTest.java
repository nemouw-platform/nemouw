package com.nemouw.specialist.analytics;

import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.media.api.PublicMediaUrls;
import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsSummaryResponse;
import com.nemouw.specialist.analytics.AnalyticsDtos.DashboardResponse;
import com.nemouw.specialist.analytics.AnalyticsRepository.Counts;
import com.nemouw.specialist.analytics.AnalyticsRepository.DailyCounts;
import com.nemouw.specialist.credential.CredentialCounts;
import com.nemouw.specialist.profile.SpecialistLookup;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;
import org.junit.jupiter.api.Test;

import java.time.*;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class AnalyticsReportServiceTest {
    private static final UUID SPECIALIST = UUID.fromString("5d1c7a20-8b34-4e9f-a6c1-2f0e9d3b7a48");
    /** 00:30 on 11 December in Beirut, still 10 December in UTC. */
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 11);

    private final AnalyticsRepository analytics = mock(AnalyticsRepository.class);
    private final SpecialistLookup specialists = mock(SpecialistLookup.class);
    private final CredentialCounts credentials = mock(CredentialCounts.class);
    private final PublicMediaUrls mediaUrls = mock(PublicMediaUrls.class);
    private final AnalyticsCalendar calendar = new AnalyticsCalendar(
            Clock.fixed(Instant.parse("2026-12-10T22:30:00Z"), ZoneOffset.UTC), ZoneId.of("Asia/Beirut"));
    private final AnalyticsReportService service =
            new AnalyticsReportService(analytics, calendar, specialists, credentials, mediaUrls);

    private void givenTotals(long views, long unique, long clicks) {
        when(analytics.totals(eq(SPECIALIST), any())).thenReturn(new Counts(views, unique, clicks));
    }

    @Test
    void returnsOneRowPerDayWithZerosForDaysWithoutActivity() {
        givenTotals(5, 4, 1);
        when(analytics.daily(eq(SPECIALIST), any())).thenReturn(List.of(
                new DailyCounts(LocalDate.of(2026, 12, 2), 5, 4, 1)));

        AnalyticsSummaryResponse response = service.summary(SPECIALIST, "2026-12-01", "2026-12-04");

        assertThat(response.data()).extracting(r -> r.date().toString())
                .containsExactly("2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04");
        assertThat(response.data()).extracting(r -> r.profileViews()).containsExactly(0L, 5L, 0L, 0L);
        assertThat(response.data().get(1).uniqueVisitors()).isEqualTo(4);
        assertThat(response.data().get(1).whatsappClicks()).isEqualTo(1);
    }

    @Test
    void reportsTheRangeItActuallyCalculated() {
        givenTotals(0, 0, 0);

        AnalyticsSummaryResponse response = service.summary(SPECIALIST, "2026-12-01", "2026-12-04");

        assertThat(response.period().from()).isEqualTo(LocalDate.of(2026, 12, 1));
        assertThat(response.period().to()).isEqualTo(LocalDate.of(2026, 12, 4));
    }

    @Test
    void defaultsToTheLastThirtyBeirutDaysEndingToday() {
        givenTotals(0, 0, 0);

        AnalyticsSummaryResponse response = service.summary(SPECIALIST, null, null);

        assertThat(response.period().to()).isEqualTo(TODAY);
        assertThat(response.period().from()).isEqualTo(TODAY.minusDays(29));
        assertThat(response.data()).hasSize(30);
    }

    @Test
    void returnsZerosForARangeWithNoData() {
        givenTotals(0, 0, 0);

        AnalyticsSummaryResponse response = service.summary(SPECIALIST, "2020-01-01", "2020-01-03");

        assertThat(response.data()).hasSize(3).allSatisfy(row -> assertThat(row.profileViews()).isZero());
    }

    @Test
    void rejectsAnInvalidRange() {
        assertThatThrownBy(() -> service.summary(SPECIALIST, "2026-12-05", "2026-12-01"))
                .isInstanceOfSatisfying(ValidationException.class, e ->
                        assertThat(e.fieldErrors()).extracting(FieldError::field).containsExactly("start_date"));
    }

    @Test
    void leavesTheClickRateEmptyWhenThereAreNoViews() {
        givenTotals(0, 0, 3);

        assertThat(service.summary(SPECIALIST, "2026-12-01", "2026-12-04").period().whatsappClickRate()).isNull();
    }

    @Test
    void capsTheClickRateAtOne() {
        givenTotals(2, 2, 5);

        assertThat(service.summary(SPECIALIST, "2026-12-01", "2026-12-04").period().whatsappClickRate())
                .isEqualTo(1.0);
    }

    @Test
    void roundsTheClickRateToFourDecimals() {
        givenTotals(3, 3, 1);

        assertThat(service.summary(SPECIALIST, "2026-12-01", "2026-12-04").period().whatsappClickRate())
                .isEqualTo(0.3333);
    }

    @Test
    void buildsTheDashboardFromTodayAndThePrecedingSixAndTwentyNineDays() {
        givenTotals(10, 8, 2);
        when(specialists.summaryOf(SPECIALIST)).thenReturn(new SpecialistLookup.Summary(
                "Amira", "Haddad", "media/p.webp", SpecialistVerificationStatus.PENDING));
        when(mediaUrls.urlFor("media/p.webp")).thenReturn("https://cdn.nemouw.com/media/p.webp");
        when(credentials.pendingOf(SPECIALIST)).thenReturn(3);

        DashboardResponse dashboard = service.dashboard(SPECIALIST);

        assertThat(dashboard.firstName()).isEqualTo("Amira");
        assertThat(dashboard.profilePictureUrl()).isEqualTo("https://cdn.nemouw.com/media/p.webp");
        assertThat(dashboard.verificationStatus()).isEqualTo(SpecialistVerificationStatus.PENDING);
        assertThat(dashboard.pendingCredentialsCount()).isEqualTo(3);
        assertThat(dashboard.last7Days().from()).isEqualTo(TODAY.minusDays(6));
        assertThat(dashboard.last7Days().to()).isEqualTo(TODAY);
        assertThat(dashboard.last30Days().from()).isEqualTo(TODAY.minusDays(29));
        assertThat(dashboard.last30Days().whatsappClickRate()).isEqualTo(0.2);
        verify(analytics).totals(SPECIALIST, new AnalyticsRange(TODAY.minusDays(6), TODAY));
        verify(analytics).totals(SPECIALIST, new AnalyticsRange(TODAY.minusDays(29), TODAY));
    }
}