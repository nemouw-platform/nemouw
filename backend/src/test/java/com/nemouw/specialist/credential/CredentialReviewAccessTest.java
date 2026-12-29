package com.nemouw.specialist.credential;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import java.util.UUID;

import static com.nemouw.support.Fixtures.USER_ID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class CredentialReviewAccessTest {
    private static final UUID CREDENTIAL_ID = UUID.fromString("4b9e1d70-2a85-4c36-8f0d-7e5a3c9b6d12");
    private static final JwtAuthenticationToken CALLER = new JwtAuthenticationToken(
            Jwt.withTokenValue("token").header("alg", "none").subject(USER_ID.toString()).build());

    private final CredentialRepository credentials = mock(CredentialRepository.class);
    private final CredentialReviewAccess access = new CredentialReviewAccess(credentials);

    @Test
    void shouldAllowStaffOfCredentialsSyndicate() {
        when(credentials.isStaffOfCredentialSyndicate(CREDENTIAL_ID, USER_ID)).thenReturn(true);

        assertThat(access.isReviewer(CREDENTIAL_ID, CALLER)).isTrue();
    }

    @Test
    void shouldDenyEveryoneElse() {
        when(credentials.isStaffOfCredentialSyndicate(CREDENTIAL_ID, USER_ID)).thenReturn(false);

        assertThat(access.isReviewer(CREDENTIAL_ID, CALLER)).isFalse();
    }

    @Test
    void shouldDenyCallerWithoutJwt() {
        assertThat(access.isReviewer(CREDENTIAL_ID, new TestingAuthenticationToken("anonymous", null))).isFalse();
    }
}
