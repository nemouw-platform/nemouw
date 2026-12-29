package com.nemouw.common.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;

import static org.assertj.core.api.Assertions.assertThat;

/** These codes and statuses are the public API contract: a client branches on them, so changing one is a breaking change. */
class ErrorsTest {

    @Test
    void shouldUseSameMessageForWrongPasswordAndUnknownAccount() {
        assertThat(Errors.invalidCredentials().getMessage()).isEqualTo("Invalid email or password");
    }

    @Test
    void shouldCarryRetryAfterHeader() {
        TooManyRequestsException error = Errors.tooManyRequests(30);

        assertThat(error.responseHeaders().getFirst(HttpHeaders.RETRY_AFTER)).isEqualTo("30");
        assertThat(error.retryAfterSeconds()).isEqualTo(30);
    }
}
