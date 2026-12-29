package com.nemouw.user.identity;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.crypto.password.PasswordEncoder;

import static com.nemouw.support.Fixtures.PASSWORD;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PasswordHasherTest {

    /** The production encoder, so the Argon2 parameters under test are the ones that ship. */
    private static final PasswordEncoder ENCODER = new PasswordConfig().passwordEncoder(TestPasswordHasher.shippedProps());
    private static final int PASSWORD_MAX_LENGTH = PasswordPolicy.MAX_LENGTH;
    private static PasswordHasher hasher;
    private static String storedHash;

    @BeforeAll
    static void hashOnce() {
        hasher = new PasswordHasher(ENCODER);
        storedHash = hasher.hash(PASSWORD);
    }

    private final PasswordEncoder encoder = mock(PasswordEncoder.class);

    @Test
    void shouldNeverStorePasswordInHash() {
        assertThat(storedHash).doesNotContain(PASSWORD);
    }

    @Test
    void shouldSaltEveryHash() {
        String second = hasher.hash(PASSWORD);

        assertThat(second).isNotEqualTo(storedHash);
    }

    @Test
    void shouldVerifyCorrectPassword() {
        assertThat(hasher.verify(PASSWORD, storedHash)).isTrue();
    }

    @Test
    void shouldVerifyUnicodePassword() {
        String password = "p\u00E4ssw\u00F6rd-\u0645\u0631\u062D\u0628\u0627-\u65E5\u672C\u8A9E";
        String hash = hasher.hash(password);

        assertThat(hasher.verify(password, hash)).isTrue();
    }

    @Test
    void shouldRejectPasswordOverTheMaximumLength() {
        String password = "a".repeat(PASSWORD_MAX_LENGTH + 1);
        String hash = hasher.hash(password);

        assertThat(hasher.verify(password, hash)).isFalse();
    }

    @Test
    void shouldRejectWrongPassword() {
        assertThat(hasher.verify(PASSWORD + "x", storedHash)).isFalse();
    }

    @Test
    void shouldReturnFalseForNullPasswordOrHash() {
        assertThat(hasher.verify(null, storedHash)).isFalse();
        assertThat(hasher.verify(PASSWORD, null)).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = {"not-a-hash", "$argon2id$truncated"})
    void shouldReturnFalseForMalformedHash(String malformedHash) {
        assertThat(hasher.verify(PASSWORD, malformedHash)).isFalse();
    }

    @Test
    void shouldSpendRealHashingWorkOnDummyCheck() {
        when(encoder.encode(any())).thenReturn("$argon2id$dummy");
        PasswordHasher timing = new PasswordHasher(encoder);

        timing.verifyDummy(PASSWORD);

        verify(encoder).matches(PASSWORD, "$argon2id$dummy");
    }
}
