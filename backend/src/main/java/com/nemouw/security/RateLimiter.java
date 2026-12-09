package com.nemouw.security;

import java.time.Duration;

/** A per-key request budget for each policy. Implementations must be thread-safe. */
public interface RateLimiter {

    /** Spends one request of the key's budget under the policy. */
    Decision tryAcquire(RateLimitPolicy policy, String key);

    record Decision(boolean allowed, int retryAfterSeconds) {
        public static final Decision ALLOWED = new Decision(true, 0);

        public static Decision rejected(Duration wait) {
            return new Decision(false, (int) Math.max(1, Math.ceilDiv(wait.toNanos(), 1_000_000_000L)));
        }
    }
}