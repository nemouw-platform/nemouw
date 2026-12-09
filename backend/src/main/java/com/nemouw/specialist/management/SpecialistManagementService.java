package com.nemouw.specialist.management;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.query.ListQuery;
import com.nemouw.common.query.Pagination;
import com.nemouw.specialist.management.ManagedSpecialistRepository.Filter;
import com.nemouw.specialist.management.SpecialistManagementDtos.SpecialistManagementPage;
import com.nemouw.specialist.management.SpecialistManagementDtos.SpecialistManagementRow;
import com.nemouw.syndicate.SyndicateLookup;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.MultiValueMap;

import java.util.List;
import java.util.UUID;

/** Specialist rosters. Authorization is on the controller and the security chain; these methods assume it has passed. */
@Service
class SpecialistManagementService {
    private final ManagedSpecialistRepository specialists;
    private final SyndicateLookup syndicates;

    SpecialistManagementService(ManagedSpecialistRepository specialists, SyndicateLookup syndicates) {
        this.specialists = specialists;
        this.syndicates = syndicates;
    }

    @Transactional(readOnly = true)
    SpecialistManagementPage listForSyndicate(UUID syndicateId, MultiValueMap<String, String> params) {
        if (!syndicates.exists(syndicateId)) throw new ApiException(ErrorCode.NOT_FOUND);
        return page(SpecialistListParser.forSyndicate(syndicateId, params));
    }

    @Transactional(readOnly = true)
    SpecialistManagementPage listAll(MultiValueMap<String, String> params) {
        return page(SpecialistListParser.forAdmin(params));
    }

    private SpecialistManagementPage page(ListQuery<Filter> query) {
        Pagination pagination = query.pagination();
        List<SpecialistManagementRow> data = specialists.search(query.filter(), pagination).stream()
                .map(SpecialistManagementRow::from).toList();
        return new SpecialistManagementPage(data, pagination.page(), pagination.pageSize(), specialists.count(query.filter()));
    }
}