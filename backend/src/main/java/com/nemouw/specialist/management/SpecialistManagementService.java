package com.nemouw.specialist.management;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.specialist.management.SpecialistListParser.Query;
import com.nemouw.specialist.management.SpecialistManagementDtos.SpecialistManagementPage;
import com.nemouw.specialist.management.SpecialistManagementDtos.SpecialistManagementRow;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.MultiValueMap;

import java.util.List;
import java.util.UUID;

/** Specialist rosters. Authorization is on the controller and the security chain; these methods assume it has passed. */
@Service
class SpecialistManagementService {
    private final ManagedSpecialistRepository specialists;

    SpecialistManagementService(ManagedSpecialistRepository specialists) {
        this.specialists = specialists;
    }

    @Transactional(readOnly = true)
    SpecialistManagementPage listForSyndicate(UUID syndicateId, MultiValueMap<String, String> params) {
        if (!specialists.syndicateExists(syndicateId)) throw new ApiException(ErrorCode.NOT_FOUND);
        return page(SpecialistListParser.forSyndicate(params).inSyndicate(syndicateId));
    }

    @Transactional(readOnly = true)
    SpecialistManagementPage listAll(MultiValueMap<String, String> params) {
        return page(SpecialistListParser.forAdmin(params));
    }

    private SpecialistManagementPage page(Query query) {
        List<SpecialistManagementRow> data = specialists.search(query.filter(), query.pageSize(), query.offset())
                .stream().map(SpecialistManagementRow::from).toList();
        return new SpecialistManagementPage(data, query.page(), query.pageSize(), specialists.count(query.filter()));
    }
}