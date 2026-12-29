package com.nemouw.specialist.profile;

import com.nemouw.common.exception.ErrorCode;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static com.nemouw.specialist.profile.SpecialistRows.SPECIALIST_ID;
import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class SpecialistLookupTest {

    private final SpecialistRepository specialists = mock(SpecialistRepository.class);
    private final SpecialistLookup lookup = new SpecialistLookup(specialists);

    @Test
    void shouldAnswerOnboardingRequiredWithoutProfile() {
        assertApiError(() -> lookup.requireIdOf(USER_ID), ErrorCode.ONBOARDING_REQUIRED);
    }

    @Test
    void shouldSummariseSpecialist() {
        when(specialists.findSummary(SPECIALIST_ID))
                .thenReturn(Optional.of(new SpecialistSummaryRow("Amira", "Haddad", "media/p.webp", "active")));

        assertThat(lookup.summaryOf(SPECIALIST_ID)).isEqualTo(
                new SpecialistLookup.Summary("Amira", "Haddad", "media/p.webp", SpecialistVerificationStatus.ACTIVE));
    }

    @Test
    void shouldAnswerNotFoundWithoutSummary() {
        assertApiError(() -> lookup.summaryOf(SPECIALIST_ID), ErrorCode.NOT_FOUND);
    }
}
