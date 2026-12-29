package com.nemouw.security;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.mock.web.MockHttpServletRequest;

import static com.nemouw.security.RateLimitPolicy.SHIELD;
import static org.assertj.core.api.Assertions.assertThat;

class RateLimitRoutesTest {
    private final RateLimitRoutes routes = new RateLimitRoutes();

    @ParameterizedTest
    @CsvSource({
            "POST,/v1/auth/login,LOGIN",
            "POST,/v1/auth/verify-otp,CODE_VERIFY",
            "POST,/v1/auth/password/reset,CODE_VERIFY",
            "POST,/v1/auth/signup,CODE_SEND",
            "POST,/v1/auth/resend-otp,CODE_SEND",
            "POST,/v1/auth/password/forgot,CODE_SEND",
            "POST,/v1/specialists/dr.jane/events,EVENTS",
            "GET,/v1/specialists,SEARCH"})
    void shouldAddRoutePolicyAfterShield(String method, String path, RateLimitPolicy expected) {
        var request = new MockHttpServletRequest(method, path);

        assertThat(routes.policiesFor(request)).containsExactly(SHIELD, expected);
    }

    @ParameterizedTest
    @CsvSource({
            "GET,/v1/countries",
            "GET,/v1/specialists/dr.jane",
            "GET,/v1/specialists/dr.jane/events",
            "GET,/v1/specialists/search/fields",
            "GET,/v1/auth/login",
            "POST,/v1/auth/refresh"})
    void shouldApplyOnlyShieldElsewhere(String method, String path) {
        var request = new MockHttpServletRequest(method, path);

        assertThat(routes.policiesFor(request)).containsExactly(SHIELD);
    }
}
