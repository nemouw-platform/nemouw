package com.nemouw.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpMethod;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.stereotype.Component;

import java.util.List;

import static com.nemouw.common.ApiPaths.API_PREFIX;

/** Which budgets apply to a request: the global shield, plus one route policy for the sensitive endpoints. */
@Component
class RateLimitRoutes {
    private record Route(RequestMatcher matcher, RateLimitPolicy policy) {
    }

    private final List<Route> routes;

    RateLimitRoutes() {
        var path = PathPatternRequestMatcher.withDefaults();
        this.routes = List.of(
                route(path, HttpMethod.POST, "/auth/login", RateLimitPolicy.LOGIN),
                route(path, HttpMethod.POST, "/auth/verify-otp", RateLimitPolicy.CODE_VERIFY),
                route(path, HttpMethod.POST, "/auth/password/reset", RateLimitPolicy.CODE_VERIFY),
                route(path, HttpMethod.POST, "/auth/signup", RateLimitPolicy.CODE_SEND),
                route(path, HttpMethod.POST, "/auth/resend-otp", RateLimitPolicy.CODE_SEND),
                route(path, HttpMethod.POST, "/auth/password/forgot", RateLimitPolicy.CODE_SEND),
                route(path, HttpMethod.GET, "/specialists", RateLimitPolicy.SEARCH),
                route(path, HttpMethod.POST, "/specialists/*/events", RateLimitPolicy.EVENTS));
    }

    List<RateLimitPolicy> policiesFor(HttpServletRequest request) {
        return routes.stream()
                .filter(route -> route.matcher().matches(request))
                .map(Route::policy)
                .findFirst()
                .map(policy -> List.of(RateLimitPolicy.SHIELD, policy))
                .orElse(List.of(RateLimitPolicy.SHIELD));
    }

    private static Route route(PathPatternRequestMatcher.Builder path, HttpMethod method, String pattern,
                               RateLimitPolicy policy) {
        return new Route(path.matcher(method, API_PREFIX + pattern), policy);
    }
}