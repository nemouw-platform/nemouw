package com.nemouw.specialist.profile;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import java.util.UUID;

import static com.nemouw.support.Fixtures.USER_ID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class SpecialistReviewAccessTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");
    private static final JwtAuthenticationToken CALLER = new JwtAuthenticationToken(
            Jwt.withTokenValue("token").header("alg", "none").subject(USER_ID.toString()).build());

    private final SpecialistRepository specialists = mock(SpecialistRepository.class);
    private final SpecialistReviewAccess access = new SpecialistReviewAccess(specialists);

    @Test
    void shouldAllowStaffOfSpecialistsSyndicate() {
        when(specialists.isStaffOfSyndicateOf(SPECIALIST_ID, USER_ID)).thenReturn(true);

        assertThat(access.isReviewer(SPECIALIST_ID, CALLER)).isTrue();
    }

    @Test
    void shouldDenyEveryoneElse() {
        when(specialists.isStaffOfSyndicateOf(SPECIALIST_ID, USER_ID)).thenReturn(false);

        assertThat(access.isReviewer(SPECIALIST_ID, CALLER)).isFalse();
    }

    @Test
    void shouldDenyCallerWithoutJwt() {
        assertThat(access.isReviewer(SPECIALIST_ID, new TestingAuthenticationToken("anonymous", null))).isFalse();
    }
}
