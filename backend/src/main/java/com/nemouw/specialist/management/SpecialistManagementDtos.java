package com.nemouw.specialist.management;

import com.nemouw.common.enums.UserStatus;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class SpecialistManagementDtos {
    private SpecialistManagementDtos() {
    }

    public record SpecialistManagementRow(UUID id, String username, String firstName, String lastName,
                                          UUID syndicateId, String syndicateMemberNumber, UUID specialtyId,
                                          SpecialistVerificationStatus verificationStatus, UserStatus userStatus,
                                          boolean isDiscoverable, int pendingCredentialsCount, Instant createdAt) {

        static SpecialistManagementRow from(ManagedSpecialistRow r) {
            return new SpecialistManagementRow(r.id(), r.username(), r.firstName(), r.lastName(), r.syndicateId(),
                    r.syndicateMemberNumber(), r.specialtyId(),
                    SpecialistVerificationStatus.fromCode(r.verificationStatusCode()),
                    UserStatus.fromCode(r.userStatusCode()), r.isDiscoverable(), r.pendingCredentialsCount(),
                    r.createdAt().toInstant());
        }
    }

    public record SpecialistManagementPage(List<SpecialistManagementRow> data, int page, int pageSize, long total) {
    }
}