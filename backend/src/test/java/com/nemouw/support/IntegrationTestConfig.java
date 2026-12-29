package com.nemouw.support;

import com.nemouw.media.storage.ObjectStorage;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Set;
import java.util.function.Consumer;

/** The only parts of the app that integration tests replace: the database address and S3. */
@TestConfiguration(proxyBeanMethods = false)
@Import(TestData.class)
public class IntegrationTestConfig {

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgres() {
        return new PostgreSQLContainer("postgres:18-alpine");
    }

    /** Accepts every file and keeps nothing. */
    @Bean
    @Primary
    ObjectStorage fakeS3() {
        return new ObjectStorage() {
            @Override
            public void put(String key, String contentType, String cacheControl, byte[] content) {
            }

            @Override
            public Set<String> delete(Collection<String> keys) {
                return Set.copyOf(keys);
            }

            @Override
            public String presignGet(String key, Duration ttl) {
                return "https://s3.nemouw.test/" + key;
            }

            @Override
            public void scanOlderThan(Instant cutoff, Consumer<List<String>> batch) {
            }
        };
    }
}
