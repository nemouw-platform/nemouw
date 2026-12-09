package com.nemouw.security;

import com.nemouw.common.web.ClientIpResolver;
import org.springframework.stereotype.Component;

/** Builds the rate-limit filter for each chain. The filter itself is not a bean, see {@link RateLimitFilter}. */
@Component
class RateLimitFilterFactory {
    private final RateLimiter limiter;
    private final RateLimitRoutes routes;
    private final ClientIpResolver clientIp;
    private final SecurityErrorHandler errors;

    RateLimitFilterFactory(RateLimiter limiter, RateLimitRoutes routes, ClientIpResolver clientIp,
                           SecurityErrorHandler errors) {
        this.limiter = limiter;
        this.routes = routes;
        this.clientIp = clientIp;
        this.errors = errors;
    }

    RateLimitFilter create() {
        return new RateLimitFilter(limiter, routes, clientIp, errors);
    }
}