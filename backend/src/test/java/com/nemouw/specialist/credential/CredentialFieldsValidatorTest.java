package com.nemouw.specialist.credential;

import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.credential.CredentialDtos.CredentialWriteRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.LocalDate;
import java.util.List;

import static com.nemouw.common.util.ValidationLimits.TEXT_MAX;
import static org.assertj.core.api.Assertions.*;

class CredentialFieldsValidatorTest {

    private static final String TYPE = "degree";
    private static final String TITLE = "BSc Physiotherapy";
    private static final String ORG = "Lebanese University";

    private static CredentialWriteRequest request(String type, String title, String org, String number,
                                                  String issue, String expiry) {
        return new CredentialWriteRequest(type, title, org, number, issue, expiry);
    }

    private static CredentialWriteRequest withDates(String issue, String expiry) {
        return request(TYPE, TITLE, ORG, null, issue, expiry);
    }

    private static CredentialWriteRequest withField(String field, String value) {
        return switch (field) {
            case "title" -> request(TYPE, value, ORG, null, null, null);
            case "issuing_organization" -> request(TYPE, TITLE, value, null, null, null);
            case "credential_number" -> request(TYPE, TITLE, ORG, value, null, null);
            default -> throw new IllegalArgumentException(field);
        };
    }

    private static List<FieldError> errorsOf(CredentialWriteRequest request) {
        Throwable thrown = catchThrowable(() -> CredentialFieldsValidator.validated(request));
        assertThat(thrown).isInstanceOf(ValidationException.class);
        return ((ValidationException) thrown).fieldErrors();
    }

    private static FieldError invalidType() {
        return FieldErrors.invalidFormat("credential_type", "must be one of " + CredentialType.allCodes());
    }

    private static FieldError invalidDate(String field) {
        return FieldErrors.invalidFormat(field, "must be a date as YYYY-MM-DD");
    }

    private static FieldError expiryBeforeIssue() {
        return FieldErrors.invalidFormat("expiry_date", "must not be before issue_date");
    }

    @Test
    void shouldReturnTrimmedAndParsedFields() {
        CredentialFields fields = CredentialFieldsValidator.validated(request(
                "degree", "  BSc Physiotherapy  ", "\tLebanese University\n", "  LU-2014-0382 ",
                " 2010-09-01 ", "2014-06-30"));

        assertThat(fields).isEqualTo(new CredentialFields(CredentialType.DEGREE, "BSc Physiotherapy",
                "Lebanese University", "LU-2014-0382", LocalDate.of(2010, 9, 1), LocalDate.of(2014, 6, 30)));
    }

    @Test
    void shouldTurnBlankOptionalFieldsIntoNull() {
        CredentialFields fields = CredentialFieldsValidator.validated(request(TYPE, TITLE, ORG, "   ", "", " "));

        assertThat(fields.credentialNumber()).isNull();
        assertThat(fields.issueDate()).isNull();
        assertThat(fields.expiryDate()).isNull();
    }

    @Test
    void shouldAcceptExpiryOnIssueDate() {
        CredentialFields fields = CredentialFieldsValidator.validated(withDates("2026-01-31", "2026-01-31"));

        assertThat(fields.expiryDate()).isEqualTo(fields.issueDate());
    }

    @ParameterizedTest
    @ValueSource(strings = {"title", "issuing_organization", "credential_number"})
    void shouldRejectTextOverMaximumLength(String field) {
        assertThat(errorsOf(withField(field, "a".repeat(TEXT_MAX + 1))))
                .containsExactly(FieldErrors.tooLong(field, TEXT_MAX));
    }

    @Test
    void shouldReportEveryMissingRequiredField() {
        assertThat(errorsOf(request(null, null, null, null, null, null))).containsExactlyInAnyOrder(
                FieldErrors.required("credential_type"),
                FieldErrors.required("title"),
                FieldErrors.required("issuing_organization"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"diploma", "degrees", "Degree", "DEGREE", "deg ree"})
    void shouldRejectUnknownType(String type) {
        assertThat(errorsOf(request(type, TITLE, ORG, null, null, null)))
                .containsExactly(invalidType());
    }

    @ParameterizedTest
    @ValueSource(strings = {"2026/01/31", "31-01-2026", "2026-1-3", "2026-01-31T10:00", "20260131", "tomorrow"})
    void shouldRejectMalformedDates(String date) {
        assertThat(errorsOf(withDates(date, null))).containsExactly(invalidDate("issue_date"));
        assertThat(errorsOf(withDates(null, date))).containsExactly(invalidDate("expiry_date"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"2026-02-30", "2025-02-29", "2026-13-01", "2026-00-10", "2026-04-31"})
    void shouldRejectDatesThatDoNotExist(String date) {
        assertThat(errorsOf(withDates(date, null))).containsExactly(invalidDate("issue_date"));
        assertThat(errorsOf(withDates(null, date))).containsExactly(invalidDate("expiry_date"));
    }

    @Test
    void shouldRejectExpiryBeforeIssue() {
        assertThat(errorsOf(withDates("2026-01-31", "2026-01-30"))).containsExactly(expiryBeforeIssue());
    }
}
