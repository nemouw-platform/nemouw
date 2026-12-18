package com.nemouw.security;

import com.nemouw.common.config.AppProperties.RateLimit;
import com.nemouw.common.config.AppProperties.RateLimit.Budget;
import com.nemouw.common.config.AppProperties.RateLimit.Store;
import com.nemouw.security.RateLimiter.Decision;
import com.nemouw.support.Fixtures.MutableClock;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.*;

import static com.nemouw.security.RateLimitPolicy.LOGIN;
import static com.nemouw.security.RateLimitPolicy.SEARCH;
import static com.nemouw.support.Fixtures.NOW;
import static org.assertj.core.api.Assertions.assertThat;

class CaffeineRateLimiterTest {
    private static final String CLIENT_A = "203.0.113.7";
    private static final String CLIENT_B = "198.51.100.9";

    private final MutableClock clock = new MutableClock(NOW);

    private CaffeineRateLimiter limiterWithLoginBudget(int requests) {
        var login = new Budget(requests, Duration.ofMinutes(1));
        var other = new Budget(100, Duration.ofMinutes(1));
        var limits = new RateLimit(100, new Store(1_000, Duration.ofMinutes(15)), login, other, other, other, other);
        return new CaffeineRateLimiter(limits, clock);
    }

    private static boolean allowed(Future<Decision> future) {
        try {
            return future.get().allowed();
        } catch (InterruptedException | ExecutionException e) {
            throw new IllegalStateException(e);
        }
    }

    @Test
    void allowsRequestsUpToTheBudgetThenRejects() {
        CaffeineRateLimiter limiter = limiterWithLoginBudget(3);

        List<Boolean> results = List.of(
                limiter.tryAcquire(LOGIN, CLIENT_A).allowed(), limiter.tryAcquire(LOGIN, CLIENT_A).allowed(),
                limiter.tryAcquire(LOGIN, CLIENT_A).allowed(), limiter.tryAcquire(LOGIN, CLIENT_A).allowed());

        assertThat(results).containsExactly(true, true, true, false);
    }

    @Test
    void rejectionCarriesARetryAfterWithinThePeriod() {
        CaffeineRateLimiter limiter = limiterWithLoginBudget(1);
        limiter.tryAcquire(LOGIN, CLIENT_A);

        Decision rejected = limiter.tryAcquire(LOGIN, CLIENT_A);

        assertThat(rejected.retryAfterSeconds()).isBetween(1, 60);
    }

    @Test
    void givesEachPolicyItsOwnBudget() {
        CaffeineRateLimiter limiter = limiterWithLoginBudget(1);
        limiter.tryAcquire(LOGIN, CLIENT_A);

        assertThat(limiter.tryAcquire(SEARCH, CLIENT_A).allowed()).isTrue();
    }

    @Test
    void givesEachClientItsOwnBudget() {
        CaffeineRateLimiter limiter = limiterWithLoginBudget(1);
        limiter.tryAcquire(LOGIN, CLIENT_A);

        assertThat(limiter.tryAcquire(LOGIN, CLIENT_B).allowed()).isTrue();
    }

    @Test
    void keepsTheBudgetSpentUntilThePeriodHasPassed() {
        CaffeineRateLimiter limiter = limiterWithLoginBudget(1);
        limiter.tryAcquire(LOGIN, CLIENT_A);
        clock.advance(Duration.ofSeconds(59));

        assertThat(limiter.tryAcquire(LOGIN, CLIENT_A).allowed()).isFalse();
    }

    @Test
    void restoresTheBudgetAfterThePeriod() {
        CaffeineRateLimiter limiter = limiterWithLoginBudget(1);
        limiter.tryAcquire(LOGIN, CLIENT_A);
        clock.advance(Duration.ofMinutes(1));

        assertThat(limiter.tryAcquire(LOGIN, CLIENT_A).allowed()).isTrue();
    }

    @Test
    void letsExactlyTheBudgetThroughWhen200RequestsArriveTogetherFromEightThreads() throws InterruptedException {
        CaffeineRateLimiter limiter = limiterWithLoginBudget(50);
        ExecutorService pool = Executors.newFixedThreadPool(8);
        List<Callable<Decision>> requests = Collections.nCopies(200, () -> limiter.tryAcquire(LOGIN, CLIENT_A));

        try {
            long allowed = pool.invokeAll(requests).stream().filter(CaffeineRateLimiterTest::allowed).count();

            assertThat(allowed).isEqualTo(50);
        } finally {
            pool.shutdownNow();
        }
    }
}