package com.nemouw.specialist.management;

import com.nemouw.specialist.management.SpecialistManagementDtos.SpecialistManagementPage;
import com.nemouw.syndicate.access.AdminOrSyndicateStaff;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
public class SpecialistManagementController {
    private final SpecialistManagementService service;

    SpecialistManagementController(SpecialistManagementService service) {
        this.service = service;
    }

    @GetMapping("/syndicates/{syndicateId}/specialists")
    @AdminOrSyndicateStaff
    public SpecialistManagementPage listForSyndicate(@PathVariable UUID syndicateId,
                                                     @RequestParam MultiValueMap<String, String> params) {
        return service.listForSyndicate(syndicateId, params);
    }

    @GetMapping("/admin/specialists")
    SpecialistManagementPage listAll(@RequestParam MultiValueMap<String, String> params) {
        return service.listAll(params);
    }
}