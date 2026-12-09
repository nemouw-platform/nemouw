package com.nemouw.specialist.management;

import java.time.OffsetDateTime;
import java.util.UUID;

record ManagedSpecialistRow(UUID id, String username, String firstName, String lastName, UUID syndicateId,
                            String syndicateMemberNumber, UUID specialtyId, String verificationStatusCode,
                            String userStatusCode, boolean isDiscoverable, int pendingCredentialsCount,
                            OffsetDateTime createdAt) {
}