package com.nemouw.security;

import com.nemouw.common.exception.Errors;
import com.nemouw.common.web.ClientIpResolver;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;

/**
 * Rejects clients that exceed a budget with 429 and Retry-After.
 * Not a bean on purpose: SecurityConfig adds it to each security chain right after the CORS filter, so the 429
 * carries CORS headers and the browser lets the frontend read it. Budgets live in {@link RateLimiter}.
 */
public class RateLimitFilter extends OncePerRequestFilter {
    private static final int IPV6_PREFIX_GROUPS = 4;   // /64

    private final RateLimiter limiter;
    private final RateLimitRoutes routes;
    private final ClientIpResolver clientIp;
    private final SecurityErrorHandler errors;

    RateLimitFilter(RateLimiter limiter, RateLimitRoutes routes, ClientIpResolver clientIp,
                    SecurityErrorHandler errors) {
        this.limiter = limiter;
        this.routes = routes;
        this.clientIp = clientIp;
        this.errors = errors;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return "OPTIONS".equalsIgnoreCase(request.getMethod());   // CORS preflight
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String key = clientKey(clientIp.resolve(request));
        for (RateLimitPolicy policy : routes.policiesFor(request)) {
            RateLimiter.Decision decision = limiter.tryAcquire(policy, key);
            if (!decision.allowed()) {
                errors.write(response, Errors.tooManyRequests(decision.retryAfterSeconds()));
                return;
            }
        }
        chain.doFilter(request, response);
    }

    /** One key per IPv4 address and per IPv6 /64, so a client cannot dodge its budget by rotating addresses. */
    static String clientKey(String ip) {
        if (ip == null) return "unknown";
        if (!ip.contains(":")) return ip;
        String[] groups = ip.split(":");   // ClientIpResolver yields the uncompressed form
        return String.join(":", Arrays.copyOf(groups, Math.min(IPV6_PREFIX_GROUPS, groups.length))) + "::/64";
    }
}