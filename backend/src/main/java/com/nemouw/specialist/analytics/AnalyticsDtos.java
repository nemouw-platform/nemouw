package com.nemouw.specialist.analytics;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.nemouw.specialist.analytics.AnalyticsRepository.Counts;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;

import java.time.LocalDate;
import java.util.List;

public final class AnalyticsDtos {
    private AnalyticsDtos() {
    }

    public record AnalyticsEventRequest(String eventType, String visitorId) {
    }

    /** Metrics for one inclusive range; the range itself is part of the answer so the UI never has to guess it. */
    public record AnalyticsPeriod(LocalDate from, LocalDate to, long profileViews, long uniqueVisitors,
                                  long whatsappClicks, Double whatsappClickRate) {

        static AnalyticsPeriod of(AnalyticsRange range, Counts counts) {
            return new AnalyticsPeriod(range.from(), range.to(), counts.profileViews(), counts.uniqueVisitors(),
                    counts.whatsappClicks(), clickRate(counts.whatsappClicks(), counts.profileViews()));
        }

        /** Clicks per view, capped at 1 and rounded to 4 decimals; null when there are no views. */
        private static Double clickRate(long clicks, long views) {
            if (views == 0) return null;
            return Math.round(Math.min(1.0, (double) clicks / views) * 10_000) / 10_000.0;
        }
    }

    public record AnalyticsDailyRow(LocalDate date, long profileViews, long uniqueVisitors, long whatsappClicks) {
        static AnalyticsDailyRow of(LocalDate date, Counts counts) {
            return new AnalyticsDailyRow(date, counts.profileViews(), counts.uniqueVisitors(), counts.whatsappClicks());
        }
    }

    public record AnalyticsSummaryResponse(AnalyticsPeriod period, List<AnalyticsDailyRow> data) {
    }

    public record DashboardResponse(String firstName, String lastName, String profilePictureUrl,
                                    SpecialistVerificationStatus verificationStatus, int pendingCredentialsCount,
                                    @JsonProperty("last_7_days") AnalyticsPeriod last7Days,
                                    @JsonProperty("last_30_days") AnalyticsPeriod last30Days) {
    }
}