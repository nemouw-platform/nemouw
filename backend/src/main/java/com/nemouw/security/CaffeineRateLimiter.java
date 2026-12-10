package com.nemouw.security;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.nemouw.common.config.AppProperties;
import com.nemouw.common.config.AppProperties.RateLimit;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import io.github.bucket4j.TimeMeter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.Map;

/**
 * In-process {@link RateLimiter}: one Bucket4j bucket per policy and key, held in a size- and time-bounded cache.
 * Per instance, so with several instances the effective budget multiplies.
 */
@Component
class CaffeineRateLimiter implements RateLimiter {
    private final Cache<String, Bucket> buckets;
    private final Map<RateLimitPolicy, Bandwidth> bandwidths = new EnumMap<>(RateLimitPolicy.class);
    private final TimeMeter timeMeter;

    @Autowired
    CaffeineRateLimiter(AppProperties props) {
        this(props.rateLimit(), Clock.systemUTC());
    }

    CaffeineRateLimiter(RateLimit limits, Clock clock) {
        this.timeMeter = new ClockTimeMeter(clock);
        this.buckets = Caffeine.newBuilder()
                .maximumSize(limits.store().maximumSize())
                .expireAfterAccess(limits.store().expireAfterAccess())
                .build();
        for (RateLimitPolicy policy : RateLimitPolicy.values()) {
            bandwidths.put(policy, bandwidthOf(policy, limits));
        }
    }

    @Override
    public Decision tryAcquire(RateLimitPolicy policy, String key) {
        Bucket bucket = buckets.get(policy.name() + ':' + key, _ -> newBucket(policy));
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);
        return probe.isConsumed()
                ? Decision.ALLOWED
                : Decision.rejected(Duration.ofNanos(probe.getNanosToWaitForRefill()));
    }

    private Bucket newBucket(RateLimitPolicy policy) {
        return Bucket.builder()
                .withCustomTimePrecision(timeMeter)
                .addLimit(bandwidths.get(policy))
                .build();
    }

    private static Bandwidth bandwidthOf(RateLimitPolicy policy, RateLimit limits) {
        return switch (policy) {
            case SHIELD -> bandwidth(limits.requestsPerSecond(), Duration.ofSeconds(1));
            case LOGIN -> bandwidth(limits.login());
            case CODE_VERIFY -> bandwidth(limits.codeVerify());
            case CODE_SEND -> bandwidth(limits.codeSend());
            case SEARCH -> bandwidth(limits.search());
            case EVENTS -> bandwidth(limits.events());
        };
    }

    private static Bandwidth bandwidth(RateLimit.Budget budget) {
        return bandwidth(budget.requests(), budget.per());
    }

    private static Bandwidth bandwidth(int requests, Duration per) {
        return Bandwidth.builder().capacity(requests).refillGreedy(requests, per).build();
    }

    private record ClockTimeMeter(Clock clock) implements TimeMeter {
        @Override
        public long currentTimeNanos() {
            Instant now = clock.instant();
            return now.getEpochSecond() * 1_000_000_000L + now.getNano();
        }

        @Override
        public boolean isWallClockBased() {
            return true;
        }
    }
}