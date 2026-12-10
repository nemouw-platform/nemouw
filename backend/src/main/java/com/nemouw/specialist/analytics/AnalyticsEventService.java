package com.nemouw.specialist.analytics;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.util.Validator;
import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsEventRequest;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

/** Records a profile view or WhatsApp click for a discoverable specialist. */
@Service
class AnalyticsEventService {
    private static final Pattern VISITOR_ID = Pattern.compile("^[A-Za-z0-9_-]{8,64}$");

    private final AnalyticsRepository analytics;
    private final VisitorHasher hasher;
    private final AnalyticsCalendar calendar;

    AnalyticsEventService(AnalyticsRepository analytics, VisitorHasher hasher, AnalyticsCalendar calendar) {
        this.analytics = analytics;
        this.hasher = hasher;
        this.calendar = calendar;
    }

    void record(String username, AnalyticsEventRequest req) {
        AnalyticsEventType type = validate(req);
        UUID specialistId = analytics.findDiscoverableIdByUsername(username.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
        String visitorHash = req.visitorId() == null ? null : hasher.hash(req.visitorId());
        analytics.insert(specialistId, type, visitorHash, calendar.today());
    }

    private static AnalyticsEventType validate(AnalyticsEventRequest req) {
        Validator v = new Validator().required("event_type", req.eventType());
        AnalyticsEventType type = null;
        if (req.eventType() != null && !req.eventType().isBlank()) {
            type = AnalyticsEventType.tryFrom(req.eventType().trim()).orElse(null);
            v.check(type != null,
                    FieldErrors.invalidFormat("event_type", "must be one of " + AnalyticsEventType.allCodes()));
        }
        v.check(req.visitorId() == null || VISITOR_ID.matcher(req.visitorId()).matches(),
                FieldErrors.invalidFormat("visitor_id", "must be 8 to 64 letters, digits, '_' or '-'"));
        v.throwIfInvalid();
        return type;
    }
}