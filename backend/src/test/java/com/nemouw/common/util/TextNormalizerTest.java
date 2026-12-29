package com.nemouw.common.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class TextNormalizerTest {

    @Test
    void shouldStripAndLowercaseEmail() {
        String email = TextNormalizer.normalizeEmail("\u00A0 Amira.Haddad@ClinicMail.org \n");

        assertThat(email).isEqualTo("amira.haddad@clinicmail.org");
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', nullValues = "NULL", value = {
            "amira.haddad@clinicmail.org | amira.haddad",
            "omar@a@b.org                | omar",
            "@clinicmail.org             | NULL",
            "no-at-sign                  | NULL",
            "NULL                        | NULL"
    })
    void shouldExtractLocalPartOfEmail(String email, String expected) {
        assertThat(TextNormalizer.emailLocalPart(email)).isEqualTo(expected);
    }

    @ParameterizedTest
    @ValueSource(strings = {"  Dr  ", "\tDr\n", "\u00A0Dr\u2003", "\u0001Dr\u0001"})
    void shouldStripInvisibleCharactersFromBothEnds(String value) {
        assertThat(TextNormalizer.strip(value)).isEqualTo("Dr");
    }

    @Test
    void shouldKeepInvisibleCharactersInsideText() {
        assertThat(TextNormalizer.strip(" Dr\u00A0Smith ")).isEqualTo("Dr\u00A0Smith");
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   ", "\t\n", "\u00A0\u2003\u0001"})
    void shouldTurnBlankTextIntoNull(String value) {
        assertThat(TextNormalizer.blankToNull(value)).isNull();
    }

    @Test
    void shouldKeepZeroWidthCharactersNeededByArabicText() {
        assertThat(TextNormalizer.strip("\u200Bx\u200F")).isEqualTo("\u200Bx\u200F");
    }

    @Test
    void shouldComposeDecomposedLetters() {
        assertThat(TextNormalizer.nfc("cafe\u0301")).isEqualTo("caf\u00E9");
    }

    @Test
    void shouldFoldFullWidthLettersOnlyWithNfkc() {
        assertThat(TextNormalizer.nfc("\uFF21\uFF22\uFF23")).isEqualTo("\uFF21\uFF22\uFF23");
        assertThat(TextNormalizer.nfkc("\uFF21\uFF22\uFF23")).isEqualTo("ABC");
    }
}
