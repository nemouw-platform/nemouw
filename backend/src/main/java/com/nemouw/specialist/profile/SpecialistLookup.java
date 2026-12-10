package com.nemouw.specialist.profile;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.Errors;
import org.springframework.stereotype.Service;

import java.util.UUID;

/** Resolves the specialist behind an authenticated user. */
@Service
public class SpecialistLookup {
    public record Summary(String firstName, String lastName, String profilePictureKey,
                          SpecialistVerificationStatus verificationStatus) {
    }

    private final SpecialistRepository specialists;

    SpecialistLookup(SpecialistRepository specialists) {
        this.specialists = specialists;
    }

    public UUID requireIdOf(UUID userId) {
        return specialists.findIdByUserId(userId).orElseThrow(Errors::onboardingRequired);
    }

    public Summary summaryOf(UUID specialistId) {
        SpecialistSummaryRow row = specialists.findSummary(specialistId)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND));
        return new Summary(row.firstName(), row.lastName(), row.profilePictureKey(),
                SpecialistVerificationStatus.fromCode(row.verificationStatusCode()));
    }
}