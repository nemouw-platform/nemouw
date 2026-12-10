package com.nemouw.syndicate.staff;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.util.Validator;
import com.nemouw.syndicate.SyndicateLookup;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateOwnerChangeRequest;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateStaffResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Who owns a syndicate. The previous owner always stays on as regular staff.
 */
@Service
class SyndicateOwnerService {
    private static final Logger log = LoggerFactory.getLogger(SyndicateOwnerService.class);

    private final SyndicateStaffRepository staff;
    private final SyndicateStaffAssembler assembler;
    private final SyndicateLookup syndicates;

    SyndicateOwnerService(SyndicateStaffRepository staff, SyndicateStaffAssembler assembler, SyndicateLookup syndicates) {
        this.staff = staff;
        this.assembler = assembler;
        this.syndicates = syndicates;
    }

    @Transactional
    SyndicateStaffResponse changeOwner(UUID syndicateId, SyndicateOwnerChangeRequest req) {
        if (!syndicates.exists(syndicateId)) throw new ApiException(ErrorCode.NOT_FOUND);

        new Validator().notNull("staff_id", req.staffId()).throwIfInvalid();

        SyndicateStaffRow next = staff.findInSyndicate(req.staffId(), syndicateId)   // must be staff of THIS syndicate
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
        if (next.isOwner()) throw new ApiException(ErrorCode.ALREADY_OWNER);
        SyndicateStaffRow current = staff.findOwner(syndicateId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));

        staff.transferOwnership(current.id(), next.id());

        log.info("OWNER_CHANGED syndicate={} from={} to={}", syndicateId, current.userId(), next.userId());
        return assembler.toResponse(staff.findInSyndicate(next.id(), syndicateId).orElseThrow());
    }
}