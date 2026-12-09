package com.nemouw.specialist.management;

import java.time.OffsetDateTime;
import java.util.UUID;

record ManagedSpecialistRow(UUID id, String username, UUID syndicateId, String syndicateMemberNumber,
                            UUID specialtyId, String verificationStatusCode, String userStatusCode,
                            int pendingCredentialsCount, OffsetDateTime createdAt) {
}