package com.nemouw.user.identity;

import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.FieldErrors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;
import static org.assertj.core.api.Assertions.assertThat;

class PasswordPolicyTest {

    private static final String FIELD = "password";
    private static final String FILLER = "vK9#mQ2$xL7!pR4@";
    private static final String EMOJI = "\uD83D\uDE00";
    private static final int PASSWORD_MIN_LENGTH = PasswordPolicy.MIN_LENGTH;
    private static final int PASSWORD_MAX_LENGTH = PasswordPolicy.MAX_LENGTH;

    private static String filler(int length) {
        return FILLER.repeat(length / FILLER.length() + 1).substring(0, length);
    }

    /** Puts a word in front of a filler that is long enough to pass the length rule on its own. */
    private static String padded(String prefix) {
        return prefix + filler(PASSWORD_MIN_LENGTH);
    }

    private static String strongPassword() {
        return filler(16);
    }

    private static List<FieldError> only(FieldError error) {
        return List.of(error);
    }

    @Test
    void shouldAcceptPlainPassphrase() {
        List<FieldError> errors = PasswordPolicy.check(FIELD, "mauve otter lantern quartz");

        assertThat(errors).isEmpty();
    }

    @Test
    void shouldRejectPasswordBelowMinimumLength() {
        List<FieldError> errors = PasswordPolicy.check(FIELD, filler(PASSWORD_MIN_LENGTH - 1));

        assertThat(errors).isEqualTo(only(FieldErrors.tooShort(FIELD, PASSWORD_MIN_LENGTH)));
    }

    @Test
    void shouldAcceptMinimumAndMaximumLength() {
        assertThat(PasswordPolicy.check(FIELD, filler(PASSWORD_MIN_LENGTH))).isEmpty();
        assertThat(PasswordPolicy.check(FIELD, filler(PASSWORD_MAX_LENGTH))).isEmpty();
    }

    @Test
    void shouldRejectPasswordAboveMaximumLength() {
        List<FieldError> errors = PasswordPolicy.check(FIELD, filler(PASSWORD_MAX_LENGTH + 1));

        assertThat(errors).isEqualTo(only(FieldErrors.tooLong(FIELD, PASSWORD_MAX_LENGTH)));
    }

    @Test
    void shouldCountEmojiAsOneCharacter() {
        assertThat(PasswordPolicy.check(FIELD, EMOJI.repeat(PASSWORD_MIN_LENGTH - 1)))
                .isEqualTo(only(FieldErrors.tooShort(FIELD, PASSWORD_MIN_LENGTH)));
        assertThat(PasswordPolicy.check(FIELD, EMOJI.repeat(PASSWORD_MAX_LENGTH))).isEmpty();
        assertThat(PasswordPolicy.check(FIELD, EMOJI.repeat(PASSWORD_MAX_LENGTH + 1)))
                .isEqualTo(only(FieldErrors.tooLong(FIELD, PASSWORD_MAX_LENGTH)));
    }

    @Test
    void shouldCheckPersonalInfoFromFourCharacters() {
        assertThat(PasswordPolicy.check(FIELD, padded("bob"), "bob")).isEmpty();
        assertThat(PasswordPolicy.check(FIELD, padded("anna"), "anna"))
                .isEqualTo(only(FieldErrors.containsPersonalInfo(FIELD)));
    }

    @Test
    void shouldIgnoreNullAndBlankPersonalInfo() {
        assertThat(PasswordPolicy.check(FIELD, strongPassword(), null, "", "   ")).isEmpty();
        assertThat(PasswordPolicy.check(FIELD, strongPassword(), (String[]) null)).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {" ", "\t", "\n"})
    void shouldRequireNonBlankPassword(String whitespace) {
        List<FieldError> errors = PasswordPolicy.check(FIELD, whitespace.repeat(PASSWORD_MIN_LENGTH));

        assertThat(errors).isEqualTo(only(FieldErrors.required(FIELD)));
    }

    @ParameterizedTest
    @ValueSource(strings = {"administrator", "ADMINISTRATOR", "Administrator123!", "@dm1n1str@t0r"})
    void shouldRejectDisguisedCommonPasswords(String password) {
        assertThat(PasswordPolicy.check(FIELD, password)).isEqualTo(only(FieldErrors.tooCommon(FIELD)));
    }

    @ParameterizedTest
    @ValueSource(strings = {"qwertyuiop!!!", "Superman12345", "Letmein123456", "Trustno1!!!!!"})
    void shouldRejectBlocklistedPasswords(String password) {
        assertThat(PasswordPolicy.check(FIELD, password)).isEqualTo(only(FieldErrors.tooCommon(FIELD)));
    }

    @ParameterizedTest
    @ValueSource(strings = {"nemouw2026", "NeMoUw", "n3m0uw", "my nemouw login"})
    void shouldRejectServiceName(String word) {
        assertThat(PasswordPolicy.check(FIELD, padded(word)))
                .isEqualTo(only(FieldErrors.containsPersonalInfo(FIELD)));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "amira.haddad    | amirahaddad2026!!",
            "karim_nassar    | KarimNassar-2026!",
            "omar+newsletter | omarnewsletter#9"
    })
    void shouldRejectEmailPartWithoutItsSeparators(String emailPart, String password) {
        List<FieldError> errors = PasswordPolicy.check(FIELD, password, emailPart);

        assertThat(errors).isEqualTo(only(FieldErrors.containsPersonalInfo(FIELD)));
    }

    @Test
    void shouldRejectPersonalInfoInLeetSpeak() {
        List<FieldError> errors = PasswordPolicy.check(FIELD, padded("j0hnsm1th"), "johnsmith");

        assertThat(errors).isEqualTo(only(FieldErrors.containsPersonalInfo(FIELD)));
    }

    @Test
    void shouldReportCommonAndPersonalInfoTogether() {
        List<FieldError> errors = PasswordPolicy.check(FIELD, "administrator", "administrator");

        assertThat(errors).containsExactly(
                FieldErrors.tooCommon(FIELD),
                FieldErrors.containsPersonalInfo(FIELD));
    }
}
