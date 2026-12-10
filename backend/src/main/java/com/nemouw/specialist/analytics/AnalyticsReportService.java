package com.nemouw.specialist.analytics;

import com.nemouw.media.api.PublicMediaUrls;
import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsDailyRow;
import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsPeriod;
import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsSummaryResponse;
import com.nemouw.specialist.analytics.AnalyticsDtos.DashboardResponse;
import com.nemouw.specialist.analytics.AnalyticsRepository.Counts;
import com.nemouw.specialist.analytics.AnalyticsRepository.DailyCounts;
import com.nemouw.specialist.credential.CredentialCounts;
import com.nemouw.specialist.profile.SpecialistLookup;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/** The specialist's own figures: a filterable daily breakdown and the home-screen dashboard. */
@Service
class AnalyticsReportService {
    private static final int WEEK_DAYS = 7;
    private static final int MONTH_DAYS = 30;

    private final AnalyticsRepository analytics;
    private final AnalyticsCalendar calendar;
    private final SpecialistLookup specialists;
    private final CredentialCounts credentials;
    private final PublicMediaUrls mediaUrls;

    AnalyticsReportService(AnalyticsRepository analytics, AnalyticsCalendar calendar, SpecialistLookup specialists,
                           CredentialCounts credentials, PublicMediaUrls mediaUrls) {
        this.analytics = analytics;
        this.calendar = calendar;
        this.specialists = specialists;
        this.credentials = credentials;
        this.mediaUrls = mediaUrls;
    }

    @Transactional(readOnly = true)
    AnalyticsSummaryResponse summary(UUID specialistId, String startDate, String endDate) {
        AnalyticsRange range = AnalyticsRangeParser.parse(startDate, endDate, calendar.today());
        Map<LocalDate, Counts> perDay = analytics.daily(specialistId, range).stream()
                .collect(Collectors.toMap(DailyCounts::eventDate, DailyCounts::counts));
        List<AnalyticsDailyRow> rows = range.days().stream()
                .map(day -> AnalyticsDailyRow.of(day, perDay.getOrDefault(day, Counts.ZERO)))
                .toList();
        return new AnalyticsSummaryResponse(period(specialistId, range), rows);
    }

    @Transactional(readOnly = true)
    DashboardResponse dashboard(UUID specialistId) {
        LocalDate today = calendar.today();
        SpecialistLookup.Summary me = specialists.summaryOf(specialistId);
        return new DashboardResponse(me.firstName(), me.lastName(), mediaUrls.urlFor(me.profilePictureKey()),
                me.verificationStatus(), credentials.pendingOf(specialistId),
                period(specialistId, AnalyticsRange.lastDays(WEEK_DAYS, today)),
                period(specialistId, AnalyticsRange.lastDays(MONTH_DAYS, today)));
    }

    private AnalyticsPeriod period(UUID specialistId, AnalyticsRange range) {
        return AnalyticsPeriod.of(range, analytics.totals(specialistId, range));
    }
}