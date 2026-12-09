package com.nemouw.security;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.RetryAfterException;
import com.nemouw.common.web.ClientIpResolver;
import com.nemouw.security.RateLimiter.Decision;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class RateLimitFilterTest {
    private static final String IP = "203.0.113.7";

    private final RateLimiter limiter = mock(RateLimiter.class);
    private final ClientIpResolver clientIp = mock(ClientIpResolver.class);
    private final SecurityErrorHandler errors = mock(SecurityErrorHandler.class);
    private final RateLimitFilter filter = new RateLimitFilter(limiter, new RateLimitRoutes(), clientIp, errors);

    private final MockHttpServletResponse response = new MockHttpServletResponse();
    private final MockFilterChain chain = new MockFilterChain();

    @Test
    void passesTheRequestOnWhileEveryBudgetHasRoom() throws Exception {
        var request = new MockHttpServletRequest("POST", "/v1/auth/login");
        when(clientIp.resolve(request)).thenReturn(IP);
        when(limiter.tryAcquire(any(), eq(IP))).thenReturn(Decision.ALLOWED);

        filter.doFilter(request, response, chain);

        assertThat(chain.getRequest()).isNotNull();
        verifyNoInteractions(errors);
    }

    @Test
    void answers429WithRetryAfterWhenTheRoutePolicyIsExhausted() throws Exception {
        var request = new MockHttpServletRequest("POST", "/v1/auth/login");
        when(clientIp.resolve(request)).thenReturn(IP);
        when(limiter.tryAcquire(RateLimitPolicy.SHIELD, IP)).thenReturn(Decision.ALLOWED);
        when(limiter.tryAcquire(RateLimitPolicy.LOGIN, IP)).thenReturn(Decision.rejected(Duration.ofSeconds(12)));

        filter.doFilter(request, response, chain);

        ArgumentCaptor<ApiException> error = ArgumentCaptor.forClass(ApiException.class);
        verify(errors).write(eq(response), error.capture());
        assertThat(((RetryAfterException) error.getValue()).retryAfterSeconds()).isEqualTo(12);
        assertThat(chain.getRequest()).isNull();
    }

    @Test
    void skipsCorsPreflight() throws Exception {
        var request = new MockHttpServletRequest("OPTIONS", "/v1/auth/login");

        filter.doFilter(request, response, chain);

        verifyNoInteractions(limiter);
        assertThat(chain.getRequest()).isNotNull();
    }

    @Test
    void keepsIpv4AddressesAsTheyAre() {
        assertThat(RateLimitFilter.clientKey("203.0.113.7")).isEqualTo("203.0.113.7");
    }

    @Test
    void sharesOneKeyAcrossAnIpv6Slash64() {
        String a = RateLimitFilter.clientKey("2001:db8:abcd:12:0:0:0:1");
        String b = RateLimitFilter.clientKey("2001:db8:abcd:12:ffff:0:0:2");

        assertThat(a).isEqualTo(b);
    }

    @Test
    void separatesDifferentIpv6Slash64s() {
        assertThat(RateLimitFilter.clientKey("2001:db8:abcd:12:0:0:0:1"))
                .isNotEqualTo(RateLimitFilter.clientKey("2001:db8:abcd:13:0:0:0:1"));
    }

    @Test
    void usesOneSharedKeyWhenTheAddressIsUnknown() {
        assertThat(RateLimitFilter.clientKey(null)).isEqualTo("unknown");
    }
}