package com.nemouw.specialist.analytics;

import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsEventRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class AnalyticsEventController {
    private final AnalyticsEventService service;

    AnalyticsEventController(AnalyticsEventService service) {
        this.service = service;
    }

    @PostMapping("/specialists/{username}/events")
    @ResponseStatus(HttpStatus.ACCEPTED)
    void record(@PathVariable String username, @RequestBody AnalyticsEventRequest req) {
        service.record(username, req);
    }
}