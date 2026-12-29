package com.nemouw.common.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class HmacSha256Test {

    @Test
    void shouldMatchRfc4231TestVector() {
        assertThat(new HmacSha256("Jefe").hex("what do ya want for nothing?"))
                .isEqualTo("5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843");
    }

    @Test
    void shouldGiveDifferentHashesForDifferentSecrets() {
        assertThat(new HmacSha256("first-secret").hex("same input"))
                .isNotEqualTo(new HmacSha256("second-secret").hex("same input"));
    }
}
