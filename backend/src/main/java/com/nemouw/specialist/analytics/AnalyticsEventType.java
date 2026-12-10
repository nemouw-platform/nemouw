package com.nemouw.specialist.analytics;

import java.util.Arrays;
import java.util.Optional;
import java.util.stream.Collectors;

enum AnalyticsEventType {
    PROFILE_VIEW("profile_view"),
    WHATSAPP_CLICK("whatsapp_click");

    private final String code;

    AnalyticsEventType(String code) {
        this.code = code;
    }

    String code() {
        return code;
    }

    static Optional<AnalyticsEventType> tryFrom(String code) {
        return Arrays.stream(values()).filter(t -> t.code.equals(code)).findFirst();
    }

    static String allCodes() {
        return Arrays.stream(values()).map(AnalyticsEventType::code).collect(Collectors.joining(", "));
    }
}