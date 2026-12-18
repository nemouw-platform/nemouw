package com.nemouw.common.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;
import java.util.List;

/**
 * Validation runs at startup and reports every violation together, so the app refuses to start
 * with missing or weak secrets.
 */
@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        @Valid @NotNull Security security,
        @Valid @NotNull Cors cors,
        @Valid @NotNull RateLimit rateLimit,
        @Valid @NotNull Mail mail) {

    public record Security(
            @NotBlank @Size(min = 32) String jwtSecret,
            @NotBlank @Size(min = 32) String otpHashSecret,
            @NotBlank @Size(min = 32) String analyticsHashSecret,
            boolean cookieSecure,
            boolean trustProxy,
            @Min(1) @DefaultValue("900") int accessTtlSeconds,
            @Min(1) @DefaultValue("90") int refreshTtlDays
    ) {
    }

    public record Cors(
            @NotEmpty List<String> allowedOrigins,
            boolean allowLocalhostOrigins) {
    }

    public record RateLimit(
            @Min(1) int requestsPerSecond,
            @Valid @NotNull Store store,
            @Valid @NotNull Budget login,
            @Valid @NotNull Budget codeVerify,
            @Valid @NotNull Budget codeSend,
            @Valid @NotNull Budget search,
            @Valid @NotNull Budget events) {

        public record Store(@Min(1) long maximumSize, @NotNull Duration expireAfterAccess) {
        }

        public record Budget(@Min(1) int requests, @NotNull Duration per) {
        }
    }

    public record Mail(
            String resendApiKey,
            @NotBlank String from,
            @NotBlank String urlBase,
            @NotNull Delivery delivery,
            @NotBlank String fileDir) {

        public enum Delivery {LIVE, FILE}
    }
}