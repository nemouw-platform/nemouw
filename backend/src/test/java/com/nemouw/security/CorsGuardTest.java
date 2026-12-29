package com.nemouw.security;

import com.nemouw.common.config.AppProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;

import static com.nemouw.support.Fixtures.props;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CorsGuardTest {
    private static AppProperties withCors(boolean allowLocalhost, String... origins) {
        AppProperties base = props();
        return new AppProperties(base.security(), new AppProperties.Cors(List.of(origins), allowLocalhost),
                base.rateLimit(), base.mail());
    }

    @ParameterizedTest
    @ValueSource(strings = {"staging", "production", "PRODUCTION", "prod", ""})
    void shouldRejectLocalhostOriginsOutsideLocalEnvironments(String environment) {
        assertThatThrownBy(() -> new CorsGuard(withCors(true, "https://app.nemouw.com"), environment))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("allow-localhost-origins");
    }

    @ParameterizedTest
    @ValueSource(strings = {"local", "dev", "DEV"})
    void shouldAllowLocalhostAndPlainHttpInLocalEnvironments(String environment) {
        assertThatCode(() -> new CorsGuard(withCors(true, "http://localhost:3000"), environment))
                .doesNotThrowAnyException();
    }

    @Test
    void shouldRejectPlainHttpOriginInProduction() {
        assertThatThrownBy(() -> new CorsGuard(withCors(false, "http://app.nemouw.com"), "production"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("http://app.nemouw.com");
    }

    @Test
    void shouldRejectWildcardOriginInProduction() {
        assertThatThrownBy(() -> new CorsGuard(withCors(false, "https://*.nemouw.com"), "production"))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void shouldAcceptHttpsOriginsInProduction() {
        assertThatCode(() -> new CorsGuard(
                withCors(false, "https://nemouw.com", "https://admin.nemouw.com"), "production"))
                .doesNotThrowAnyException();
    }
}
