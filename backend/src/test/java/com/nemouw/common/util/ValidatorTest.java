
package com.nemouw.common.util;

import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.catchThrowable;

class ValidatorTest {

    private static List<FieldError> errorsOf(Validator validator) {
        Throwable thrown = catchThrowable(validator::throwIfInvalid);

        assertThat(thrown).isInstanceOf(ValidationException.class);

        return ((ValidationException) thrown).fieldErrors();
    }

    private static String emailOfLength(int length) {
        String localPart = "a".repeat(64);
        int domainLength = length - localPart.length() - 1;

        String domain = "b".repeat(domainLength - ".com".length()) + ".com";

        return localPart + "@" + domain;
    }

    @Test
    void shouldPassWhenEveryFieldIsValid() {
        Validator validator = new Validator()
                .required("first_name", "Amira")
                .maxLength("first_name", "Amira", 100)
                .requiredEmail("email", "amira.haddad@clinicmail.org")
                .required("password", "mauve otter lantern quartz");

        assertThatCode(validator::throwIfInvalid)
                .doesNotThrowAnyException();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "amira.haddad@clinicmail.org",
            "layla+news@mail.example.co.uk",
            "omar_k@sub.domain.example.com",
            "  amira.haddad@clinicmail.org  "
    })
    void shouldAcceptRealisticEmailAddresses(String email) {
        assertThatCode(() ->
                new Validator()
                        .email("email", email)
                        .throwIfInvalid()
        ).doesNotThrowAnyException();
    }

    @Test
    void shouldCollectEveryErrorInOrder() {
        Validator validator = new Validator()
                .required("first_name", " ")
                .requiredEmail("email", "amira.haddad")
                .required("password", null)
                .maxLength("last_name", "a".repeat(101), 100);

        assertThat(errorsOf(validator)).containsExactly(
                FieldErrors.required("first_name"),
                FieldErrors.mustBeEmail("email"),
                FieldErrors.required("password"),
                FieldErrors.tooLong("last_name", 100)
        );
    }

    @Test
    void shouldReportRequiredFieldOnce() {
        Validator validator = new Validator()
                .required("first_name", null)
                .required("first_name", " ");

        assertThat(errorsOf(validator))
                .containsExactly(FieldErrors.required("first_name"));
    }

    @Test
    void shouldCountLengthInCodePointsAfterTrimming() {
        String hundredEmoji = "\uD83D\uDE00".repeat(100);

        assertThatCode(() ->
                new Validator()
                        .maxLength("name", "  " + hundredEmoji + "  ", 100)
                        .throwIfInvalid()
        ).doesNotThrowAnyException();

        assertThat(errorsOf(
                new Validator().maxLength(
                        "name",
                        hundredEmoji + "\uD83D\uDE00",
                        100
                )
        )).containsExactly(FieldErrors.tooLong("name", 100));
    }

    @Test
    void shouldIgnoreBlankValuesInLengthCheck() {
        assertThatCode(() ->
                new Validator()
                        .maxLength("name", null, 3)
                        .maxLength("name", "   ", 3)
                        .throwIfInvalid()
        ).doesNotThrowAnyException();
    }

    @Test
    void shouldLimitEmailLength() {
        assertThatCode(() ->
                new Validator()
                        .email("email", emailOfLength(254))
                        .throwIfInvalid()
        ).doesNotThrowAnyException();

        assertThat(errorsOf(
                new Validator().email("email", emailOfLength(255))
        )).containsExactly(FieldErrors.tooLong("email", 254));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "amira.haddad",
            "amira@",
            "@clinicmail.org",
            "amira haddad@clinicmail.org",
            "amira@@clinicmail.org",
            "amira@clinicmail",
            "amira@clinic mail.org"
    })
    void shouldRejectMalformedEmailAddresses(String email) {
        assertThat(errorsOf(
                new Validator().email("email", email)
        )).containsExactly(FieldErrors.mustBeEmail("email"));
    }

    @Test
    void shouldTreatWhitespaceAsMissing() {
        assertThat(errorsOf(
                new Validator().required("token", "    ")
        )).containsExactly(FieldErrors.required("token"));
    }

    @Test
    void shouldRejectNullCharacterInsideText() {
        Validator validator = new Validator().maxLength("first_name", "Ami\0ra", 100);

        assertThat(errorsOf(validator))
                .containsExactly(FieldErrors.invalidFormat("first_name", "must not contain null characters"));
    }

    @Test
    void shouldIgnoreInvisibleCharactersAroundText() {
        Validator validator = new Validator()
                .maxLength("name", "\u00A0\0abc\u2003", 3)
                .email("email", "\u00A0amira@clinicmail.org\u00A0");

        assertThatCode(validator::throwIfInvalid).doesNotThrowAnyException();
    }
}
