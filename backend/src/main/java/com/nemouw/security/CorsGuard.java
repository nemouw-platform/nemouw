package com.nemouw.security;

import com.nemouw.common.config.AppProperties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Refuses to start outside local development with localhost, plain-http or wildcard CORS origins. */
@Component
class CorsGuard {
    private static final Set<String> LOCAL_ENVIRONMENTS = Set.of("local", "dev");

    CorsGuard(AppProperties props, @Value("${app.env}") String environment) {
        if (!LOCAL_ENVIRONMENTS.contains(environment.trim().toLowerCase(Locale.ROOT))) {
            verify(props.cors(), environment);
        }
    }

    private static void verify(AppProperties.Cors cors, String environment) {
        if (cors.allowLocalhostOrigins()) {
            throw new IllegalStateException(
                    "app.cors.allow-localhost-origins must be false when APP_ENV is '" + environment + "'");
        }
        List<String> invalid = cors.allowedOrigins().stream().filter(o -> !isHttpsOrigin(o)).toList();
        if (!invalid.isEmpty()) {
            throw new IllegalStateException("app.cors.allowed-origins must be https origins without wildcards when APP_ENV is '"
                    + environment + "', found: " + invalid);
        }
    }

    private static boolean isHttpsOrigin(String origin) {
        return origin.startsWith("https://") && !origin.contains("*");
    }
}