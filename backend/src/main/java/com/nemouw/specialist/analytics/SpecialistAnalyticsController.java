package com.nemouw.specialist.analytics;

import com.nemouw.specialist.analytics.AnalyticsDtos.AnalyticsSummaryResponse;
import com.nemouw.specialist.analytics.AnalyticsDtos.DashboardResponse;
import com.nemouw.specialist.profile.CurrentSpecialistId;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/specialists/me")
public class SpecialistAnalyticsController {
    private final AnalyticsReportService service;

    SpecialistAnalyticsController(AnalyticsReportService service) {
        this.service = service;
    }

    @GetMapping("/analytics")
    AnalyticsSummaryResponse analytics(@CurrentSpecialistId UUID specialistId,
                                       @RequestParam(name = "start_date", required = false) String startDate,
                                       @RequestParam(name = "end_date", required = false) String endDate) {
        return service.summary(specialistId, startDate, endDate);
    }

    @GetMapping("/dashboard")
    DashboardResponse dashboard(@CurrentSpecialistId UUID specialistId) {
        return service.dashboard(specialistId);
    }
}