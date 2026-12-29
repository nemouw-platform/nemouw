package com.nemouw.user.session;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

import static com.nemouw.support.Fixtures.NOW;
import static com.nemouw.support.Fixtures.SESSION_ID;
import static com.nemouw.support.Fixtures.USER_ID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class ActiveSessionValidatorTest {

    private final SessionRepository sessions = mock(SessionRepository.class);
    private final ActiveSessionValidator validator = new ActiveSessionValidator(sessions);

    private static Jwt.Builder token() {
        return Jwt.withTokenValue("eyJhbGciOiJIUzI1NiJ9.payload.signature")
                .header("alg", "HS256")
                .issuedAt(NOW)
                .expiresAt(NOW.plusSeconds(900));
    }

    private static Jwt sessionToken() {
        return token()
                .subject(USER_ID.toString())
                .claim("sid", SESSION_ID.toString())
                .claim("role", "specialist")
                .build();
    }

    private static Jwt setupToken() {
        return token()
                .subject(USER_ID.toString())
                .claim("scope", "password_setup")
                .build();
    }

    private void sessionIsLive() {
        when(sessions.isActive(SESSION_ID, USER_ID)).thenReturn(true);
    }

    @Test
    void shouldAcceptTokenOfLiveSession() {
        sessionIsLive();

        OAuth2TokenValidatorResult result = validator.validate(sessionToken());

        assertThat(result.hasErrors()).isFalse();
    }

    @Test
    void shouldAcceptPasswordSetupToken() {
        OAuth2TokenValidatorResult result = validator.validate(setupToken());

        assertThat(result.hasErrors()).isFalse();
        verifyNoInteractions(sessions);
    }

    @Test
    void shouldRejectTokenOfRevokedSession() {
        when(sessions.isActive(SESSION_ID, USER_ID)).thenReturn(false);

        OAuth2TokenValidatorResult result = validator.validate(sessionToken());

        assertThat(result.hasErrors()).isTrue();
        assertThat(result.getErrors())
                .extracting(OAuth2Error::getErrorCode)
                .containsExactly("invalid_token");
    }

    @Test
    void shouldRejectTokenWithoutSessionOrSetupScope() {
        Jwt bare = token()
                .subject(USER_ID.toString())
                .claim("role", "admin")
                .build();

        assertThat(validator.validate(bare).hasErrors()).isTrue();
        verifyNoInteractions(sessions);
    }

    @Test
    void shouldRejectTokenWithOtherScope() {
        Jwt other = token()
                .subject(USER_ID.toString())
                .claim("scope", "admin")
                .build();

        assertThat(validator.validate(other).hasErrors()).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "not-a-uuid",
            "",
            "7a1d9e02-4c55-4b8a-9f3e",
            "7a1d9e02-4c55-4b8a-9f3e-60b2c8d41e75-extra"
    })
    void shouldRejectMalformedSessionId(String sessionId) {
        Jwt malformed = token()
                .subject(USER_ID.toString())
                .claim("sid", sessionId)
                .build();

        assertThat(validator.validate(malformed).hasErrors()).isTrue();
        verifyNoInteractions(sessions);
    }

    @ParameterizedTest
    @ValueSource(strings = {"anonymous", "42", ""})
    void shouldRejectMalformedSubject(String subject) {
        Jwt malformed = token()
                .subject(subject)
                .claim("sid", SESSION_ID.toString())
                .build();

        assertThat(validator.validate(malformed).hasErrors()).isTrue();
        verifyNoInteractions(sessions);
    }

    @Test
    void shouldRejectTokenWithoutSubject() {
        Jwt anonymous = token()
                .claim("sid", SESSION_ID.toString())
                .build();

        assertThat(validator.validate(anonymous).hasErrors()).isTrue();
        verifyNoInteractions(sessions);
    }
}
