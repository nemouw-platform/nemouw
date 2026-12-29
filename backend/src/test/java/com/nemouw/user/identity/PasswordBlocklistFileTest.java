package com.nemouw.user.identity;

import org.junit.jupiter.api.Test;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

import static org.assertj.core.api.Assertions.assertThat;

/** Guards the NCSC list shipped in src/main/resources: if it is dropped, the policy would silently fall back to ~30 words. */
class PasswordBlocklistFileTest {

    private static final String RESOURCE = "/common-passwords.txt";

    private static List<String> loadEntries() throws IOException {
        try (InputStream in = PasswordPolicy.class.getResourceAsStream(RESOURCE)) {
            assertThat(in)
                    .as(RESOURCE + " is not on the classpath, so only the built-in baseline list would be used")
                    .isNotNull();
            BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
            return reader.lines()
                    .map(line -> line.trim().toLowerCase(Locale.ROOT))
                    .filter(entry -> !entry.isEmpty())
                    .toList();
        }
    }

    @Test
    void shouldShipTheFullBlocklist() throws Exception {
        List<String> entries = loadEntries();

        assertThat(entries).hasSizeGreaterThan(90_000);
    }
}
