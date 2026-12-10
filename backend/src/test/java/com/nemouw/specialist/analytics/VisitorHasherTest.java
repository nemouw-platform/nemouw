package com.nemouw.specialist.analytics;

import org.junit.jupiter.api.Test;

import static com.nemouw.support.Fixtures.props;
import static com.nemouw.support.Fixtures.propsWithAnalyticsSecret;
import static org.assertj.core.api.Assertions.assertThat;

class VisitorHasherTest {
    private static final String VISITOR = "b7e2c9a4-51d3-4f08-9a6e-3c1d8f20e5b7";

    private final VisitorHasher hasher = new VisitorHasher(props());

    @Test
    void givesTheSameVisitorTheSameHash() {
        assertThat(hasher.hash(VISITOR)).isEqualTo(hasher.hash(VISITOR));
    }

    @Test
    void givesDifferentVisitorsDifferentHashes() {
        assertThat(hasher.hash(VISITOR)).isNotEqualTo(hasher.hash("another-visitor-id"));
    }

    @Test
    void returns64LowercaseHexCharactersAndNeverTheRawId() {
        String hash = hasher.hash(VISITOR);

        assertThat(hash).matches("^[0-9a-f]{64}$").doesNotContain(VISITOR);
    }

    @Test
    void dependsOnTheSecret() {
        VisitorHasher other = new VisitorHasher(propsWithAnalyticsSecret("d".repeat(40)));

        assertThat(other.hash(VISITOR)).isNotEqualTo(hasher.hash(VISITOR));
    }
}