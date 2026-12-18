package com.nemouw.security;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.ErrorCode;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class RequestBodyLimitFilterTest {
    private static final int LIMIT = 16;
    private static final String PATH = "/v1/specialists/dr.jane/events";

    private final SecurityErrorHandler errors = mock(SecurityErrorHandler.class);
    private final RequestBodyLimitFilter filter = new RequestBodyLimitFilter(LIMIT, errors);
    private final MockHttpServletResponse response = new MockHttpServletResponse();
    private final MockFilterChain chain = new MockFilterChain();

    private static MockHttpServletRequest post(byte[] body) {
        var request = new MockHttpServletRequest("POST", PATH);
        request.setContent(body);
        return request;
    }

    private void assertRejectedAsTooLarge() throws Exception {
        ArgumentCaptor<ApiException> error = ArgumentCaptor.forClass(ApiException.class);
        verify(errors).write(eq(response), error.capture());
        assertThat(error.getValue().errorCode()).isEqualTo(ErrorCode.PAYLOAD_TOO_LARGE);
        assertThat(chain.getRequest()).isNull();
    }

    @Test
    void passesABodyWithinTheLimitAndStillLetsTheHandlerReadIt() throws Exception {
        byte[] body = "{\"a\":1}".getBytes();

        filter.doFilter(post(body), response, chain);

        assertThat(chain.getRequest().getInputStream().readAllBytes()).isEqualTo(body);
        verifyNoInteractions(errors);
    }

    @Test
    void passesABodyOfExactlyTheLimit() throws Exception {
        filter.doFilter(post(new byte[LIMIT]), response, chain);

        assertThat(chain.getRequest()).isNotNull();
    }

    @Test
    void refusesABodyOverTheLimit() throws Exception {
        filter.doFilter(post(new byte[LIMIT + 1]), response, chain);

        assertRejectedAsTooLarge();
    }

    @Test
    void refusesAnOverLimitBodyWhoseLengthIsNotDeclared() throws Exception {
        var request = new MockHttpServletRequest("POST", PATH) {
            @Override
            public long getContentLengthLong() {
                return -1;
            }
        };
        request.setContent(new byte[LIMIT + 1]);

        filter.doFilter(request, response, chain);

        assertRejectedAsTooLarge();
    }

    @Test
    void leavesRequestsThatAreNotPostsAlone() throws Exception {
        var request = new MockHttpServletRequest("GET", PATH);
        request.setContent(new byte[LIMIT + 1]);

        filter.doFilter(request, response, chain);

        assertThat(chain.getRequest()).isNotNull();
        verifyNoInteractions(errors);
    }
}