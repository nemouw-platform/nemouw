package com.nemouw.user.session;

import org.junit.jupiter.api.Test;

import static com.nemouw.support.Fixtures.USER_ID;
import static org.assertj.core.api.Assertions.assertThat;

class IssuedSessionTest {

    private static final IssuedSession SESSION = new IssuedSession(
            "eyJhbGciOiJIUzI1NiJ9.access.sig",
            "Hq7-Lm2_Xv9Tn4Rb1Zp8",
            USER_ID,
            "specialist"
    );

    @Test
    void shouldKeepTokensOutOfToString() {
        assertThat(SESSION.toString())
                .doesNotContain(SESSION.accessToken())
                .doesNotContain(SESSION.refreshToken())
                .contains(USER_ID.toString(), "specialist");
    }
}
