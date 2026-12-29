package com.nemouw.user.signup;

import com.nemouw.support.ShippedProperties;
import com.nemouw.user.session.Jwts;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

import static com.nemouw.support.Fixtures.NOW;
import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.fixedClock;
import static com.nemouw.user.session.Jwts.decodeIgnoringExpiry;
import static org.assertj.core.api.Assertions.assertThat;

class SetupTokenServiceTest {

    private static final int SETUP_TTL_SECONDS = 15 * 60;
    private static final SignupProperties SIGNUP_PROPS =
            ShippedProperties.bind("app.user.signup", SignupProperties.class);

    private final SetupTokenService service = new SetupTokenService(Jwts.encoder(), SIGNUP_PROPS, fixedClock());

    @Test
    void shouldIssueTokenWithOnlySetupScope() {
        IssuedSetupToken issued = service.issue(USER_ID);

        Jwt jwt = decodeIgnoringExpiry(issued.token());
        assertThat(issued.userId()).isEqualTo(USER_ID);
        assertThat(jwt.getSubject()).isEqualTo(USER_ID.toString());
        assertThat(jwt.getClaimAsString("scope")).isEqualTo("password_setup");
    }

    @Test
    void shouldCarryNoRoleOrSession() {
        Jwt jwt = decodeIgnoringExpiry(service.issue(USER_ID).token());

        assertThat(jwt.getClaims()).doesNotContainKeys("role", "sid");
    }

    @Test
    void shouldExpireAfterFifteenMinutes() {
        Jwt jwt = decodeIgnoringExpiry(service.issue(USER_ID).token());

        assertThat(jwt.getIssuedAt()).isEqualTo(NOW);
        assertThat(jwt.getExpiresAt()).isEqualTo(NOW.plusSeconds(SETUP_TTL_SECONDS));
        assertThat(service.issue(USER_ID).ttl()).isEqualTo(java.time.Duration.ofSeconds(SETUP_TTL_SECONDS));
    }

    @Test
    void shouldKeepTokenOutOfToString() {
        IssuedSetupToken issued = service.issue(USER_ID);

        assertThat(issued.toString()).doesNotContain(issued.token()).contains(USER_ID.toString());
    }
}
