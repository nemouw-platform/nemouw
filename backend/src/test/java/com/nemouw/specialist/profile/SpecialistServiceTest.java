package com.nemouw.specialist.profile;

import com.nemouw.common.enums.Currency;
import com.nemouw.common.enums.Gender;
import com.nemouw.common.enums.LocaleCode;
import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.exception.*;
import com.nemouw.media.api.PublicMediaUrls;
import com.nemouw.specialist.profile.SpecialistDtos.SpecialistOnboardingRequest;
import com.nemouw.specialist.profile.SpecialistDtos.SpecialistResponse;
import com.nemouw.syndicate.SyndicateLookup;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.*;
import org.mockito.ArgumentCaptor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;

import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Stream;

import static com.nemouw.specialist.profile.SpecialistRows.*;
import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.*;
import static org.junit.jupiter.params.provider.Arguments.arguments;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class SpecialistServiceTest {
    private static final UUID MEDIA_ID = UUID.fromString("f13a8c52-6e07-4d9b-a2c4-5b8e7d0f3a91");

    private static final FieldError AGE_ORDER = FieldErrors.invalidFormat("min_age_treated",
            "min_age_treated must be less than or equal to max_age_treated");
    private static final FieldError UNKNOWN_SYNDICATE = FieldErrors.invalidFormat("syndicate_id", "unknown syndicate");
    private static final FieldError RESERVED = FieldErrors.invalidFormat("username", "is not available");

    private final SpecialistRepository specialists = mock(SpecialistRepository.class);
    private final SyndicateLookup syndicates = mock(SyndicateLookup.class);
    private final PublicMediaUrls mediaUrls = mock(PublicMediaUrls.class);
    private final SpecialistService service = new SpecialistService(specialists, syndicates, mediaUrls);

    SpecialistServiceTest() {
        when(mediaUrls.urlFor(any())).thenAnswer(call -> {
            String key = call.getArgument(0);
            return key == null ? null : "https://cdn.test/" + key;
        });
    }

    private static List<FieldError> errorsOf(ThrowingCallable call) {
        Throwable thrown = catchThrowable(call);
        assertThat(thrown).isInstanceOf(ValidationException.class);
        return ((ValidationException) thrown).fieldErrors();
    }

    private static Map<String, Object> body(Object... keysAndValues) {
        Map<String, Object> body = new LinkedHashMap<>();
        for (int i = 0; i < keysAndValues.length; i += 2) body.put((String) keysAndValues[i], keysAndValues[i + 1]);
        return body;
    }

    private static DuplicateKeyException duplicate(String constraint) {
        return new DuplicateKeyException("duplicate",
                new SQLException("duplicate key value violates unique constraint \"" + constraint + "\""));
    }

    private static DataIntegrityViolationException integrity(String message) {
        return new DataIntegrityViolationException("integrity", new SQLException(message));
    }

    private void givenCurrent(SpecialistRow row) {
        when(specialists.findByUserId(USER_ID)).thenReturn(Optional.of(row));
        when(specialists.findById(row.id())).thenReturn(Optional.of(row));
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> sentChanges() {
        ArgumentCaptor<Map<String, Object>> captor =
                (ArgumentCaptor<Map<String, Object>>) (ArgumentCaptor<?>) ArgumentCaptor.forClass(Map.class);
        verify(specialists).update(eq(SPECIALIST_ID), captor.capture());
        return captor.getValue();
    }

    private void assertNothingWritten() {
        verify(specialists, never()).update(any(), any());
        verify(specialists, never()).insert(any(), any(), any(), any(), any());
    }

    private static SpecialistOnboardingRequest request(String username, UUID syndicateId, String memberNumber) {
        return new SpecialistOnboardingRequest(username, syndicateId, memberNumber);
    }

    private void givenOnboardingCanSucceed() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(specialists.insert(any(), any(), any(), any(), any())).thenReturn(SPECIALIST_ID);
        when(specialists.findById(SPECIALIST_ID)).thenReturn(Optional.of(pending()));
    }

    static Stream<Arguments> invalidNumbers() {
        return Stream.of("years_of_experience", "min_age_treated", "max_age_treated").flatMap(key -> Stream.of(
                arguments(key, -1, "must be between 0 and 100"),
                arguments(key, 101, "must be between 0 and 100"),
                arguments(key, 5.5, "must be an integer"),
                arguments(key, "5", "must be an integer"),
                arguments(key, 3_000_000_000L, "must be an integer")));
    }

    private void assertInvalid(Map<String, Object> body, FieldError... expected) {
        givenCurrent(pending());
        assertThat(errorsOf(() -> service.update(USER_ID, body))).containsExactly(expected);
        assertNothingWritten();
    }

    private void givenTheWriteFails(RuntimeException failure) {
        givenCurrent(pending());
        doThrow(failure).when(specialists).update(eq(SPECIALIST_ID), any());
    }

    private ThrowingCallable anyUpdate() {
        return () -> service.update(USER_ID, body("whatsapp_number", "+96170111222"));
    }

    @Test
    void shouldReturnOwnProfile() {
        OffsetDateTime reviewedAt = OffsetDateTime.parse("2026-03-01T10:00:00Z");
        OffsetDateTime createdAt = OffsetDateTime.parse("2026-01-01T08:00:00Z");
        OffsetDateTime updatedAt = OffsetDateTime.parse("2026-02-01T09:30:00Z");
        UUID specialtyId = UUID.fromString("e2f5a8c1-7d34-4b60-9a1e-3c8d5f0b7a42");
        SpecialistRow row = new SpecialistRow(SPECIALIST_ID, USER_ID, specialtyId, SYNDICATE_ID, "M-1001",
                "dr.amira", "female", "+96170111222", "ar", 12, MEDIA_ID, "pictures/p.webp",
                MEDIA_ID, "covers/c.webp", 5, 17, "rejected", reviewedAt, "Licence not found",
                "suspended", new BigDecimal("40.50"), new BigDecimal("80.00"), "USD", createdAt, updatedAt);
        when(specialists.findByUserId(USER_ID)).thenReturn(Optional.of(row));

        SpecialistResponse response = service.getMine(USER_ID);

        assertThat(response.id()).isEqualTo(SPECIALIST_ID);
        assertThat(response.userId()).isEqualTo(USER_ID);
        assertThat(response.specialtyId()).isEqualTo(specialtyId);
        assertThat(response.syndicateId()).isEqualTo(SYNDICATE_ID);
        assertThat(response.syndicateMemberNumber()).isEqualTo("M-1001");
        assertThat(response.username()).isEqualTo("dr.amira");
        assertThat(response.gender()).isEqualTo(Gender.FEMALE);
        assertThat(response.whatsappNumber()).isEqualTo("+96170111222");
        assertThat(response.primaryLanguage()).isEqualTo(LocaleCode.AR);
        assertThat(response.yearsOfExperience()).isEqualTo(12);
        assertThat(response.profilePictureUrl()).isEqualTo("https://cdn.test/pictures/p.webp");
        assertThat(response.coverImageUrl()).isEqualTo("https://cdn.test/covers/c.webp");
        assertThat(response.minAgeTreated()).isEqualTo(5);
        assertThat(response.maxAgeTreated()).isEqualTo(17);
        assertThat(response.verificationStatus()).isEqualTo(SpecialistVerificationStatus.REJECTED);
        assertThat(response.reviewedAt()).isEqualTo(reviewedAt.toInstant());
        assertThat(response.rejectionReason()).isEqualTo("Licence not found");
        assertThat(response.userStatus()).isEqualTo(UserStatus.SUSPENDED);
        assertThat(response.sessionPriceMin()).isEqualByComparingTo("40.50");
        assertThat(response.sessionPriceMax()).isEqualByComparingTo("80.00");
        assertThat(response.priceCurrency()).isEqualTo(Currency.USD);
        assertThat(response.createdAt()).isEqualTo(createdAt.toInstant());
        assertThat(response.updatedAt()).isEqualTo(updatedAt.toInstant());
    }

    @Test
    void shouldAnswerNotFoundBeforeOnboarding() {
        assertApiError(() -> service.getMine(USER_ID), ErrorCode.SPECIALIST_NOT_FOUND);
    }

    @Test
    void shouldCreateProfileWithNormalizedValues() {
        givenOnboardingCanSucceed();
        when(specialists.countryCurrencyCode(USER_ID)).thenReturn(Optional.of("USD"));

        SpecialistResponse response = service.onboard(USER_ID, request(" Dr.Amira ", SYNDICATE_ID, "  M-1001 "));

        verify(specialists).insert(USER_ID, "dr.amira", SYNDICATE_ID, "M-1001", Currency.USD);
        assertThat(response.id()).isEqualTo(SPECIALIST_ID);
    }

    @Test
    void shouldFallBackToDefaultCurrency() {
        givenOnboardingCanSucceed();

        service.onboard(USER_ID, request("dr.amira", SYNDICATE_ID, "M-1001"));

        verify(specialists).insert(USER_ID, "dr.amira", SYNDICATE_ID, "M-1001", Currency.DEFAULT);
    }

    @Test
    void shouldReportEveryMissingOnboardingField() {
        assertThat(errorsOf(() -> service.onboard(USER_ID, request(null, null, null))))
                .containsExactlyInAnyOrder(FieldErrors.required("username"), FieldErrors.required("syndicate_id"),
                        FieldErrors.required("syndicate_member_number"));

        verifyNoInteractions(specialists);
    }

    @ParameterizedTest
    @ValueSource(strings = {"by-id", "nemouw", "dr.nemouw"})
    void shouldRejectReservedUsername(String username) {
        assertThat(errorsOf(() -> service.onboard(USER_ID, request(username, SYNDICATE_ID, "M-1"))))
                .containsExactly(RESERVED);
    }

    @Test
    void shouldRefuseSecondProfile() {
        when(specialists.findByUserId(USER_ID)).thenReturn(Optional.of(pending()));

        assertApiError(() -> service.onboard(USER_ID, request("dr.amira", SYNDICATE_ID, "M-1")),
                ErrorCode.PROFILE_ALREADY_EXISTS);
        assertNothingWritten();
    }

    @Test
    void shouldRejectUnknownSyndicate() {
        assertThat(errorsOf(() -> service.onboard(USER_ID, request("dr.amira", SYNDICATE_ID, "M-1"))))
                .containsExactly(UNKNOWN_SYNDICATE);
        assertNothingWritten();
    }

    @Test
    void shouldRefuseTakenUsername() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(specialists.usernameTaken(eq("dr.amira"), isNull())).thenReturn(true);

        assertApiError(() -> service.onboard(USER_ID, request(" Dr.Amira ", SYNDICATE_ID, "M-1")),
                ErrorCode.USERNAME_TAKEN);
        assertNothingWritten();
    }

    @Test
    void shouldRefuseTakenMemberNumber() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(specialists.memberNumberTaken(eq(SYNDICATE_ID), eq("M-1001"), isNull())).thenReturn(true);

        assertApiError(() -> service.onboard(USER_ID, request("dr.amira", SYNDICATE_ID, " M-1001 ")),
                ErrorCode.MEMBER_NUMBER_TAKEN);
        assertNothingWritten();
    }

    @ParameterizedTest
    @CsvSource({
            "specialists_user_id_key,               PROFILE_ALREADY_EXISTS",
            "specialists_username_key,              USERNAME_TAKEN",
            "uq_user_identifiers_type_identifier,   USERNAME_TAKEN"
    })
    void shouldReportConflictWhenOnboardingLosesRace(String constraint, ErrorCode expected) {
        givenOnboardingCanSucceed();
        when(specialists.insert(any(), any(), any(), any(), any())).thenThrow(duplicate(constraint));

        assertApiError(() -> service.onboard(USER_ID, request("dr.amira", SYNDICATE_ID, "M-1")), expected);
    }

    @Test
    void shouldRequireOnboardingBeforeUpdate() {
        assertApiError(() -> service.update(USER_ID, Map.of()), ErrorCode.ONBOARDING_REQUIRED);
    }

    @Test
    void shouldChangeNothingForEmptyBody() {
        givenCurrent(pending());

        SpecialistResponse response = service.update(USER_ID, Map.of());

        assertThat(response.id()).isEqualTo(SPECIALIST_ID);
        assertThat(sentChanges()).isEmpty();
    }

    @Test
    void shouldUpdateOnlySentFields() {
        givenCurrent(pending());

        service.update(USER_ID, body("whatsapp_number", "+96170111222", "gender", "female",
                "primary_language", "ar", "years_of_experience", 12, "min_age_treated", 3, "max_age_treated", 10));

        assertThat(sentChanges())
                .containsOnlyKeys("whatsapp_number", "gender", "primary_language", "years_of_experience",
                        "min_age_treated", "max_age_treated")
                .containsEntry("whatsapp_number", "+96170111222")
                .containsEntry("gender", "female")
                .containsEntry("primary_language", "ar")
                .containsEntry("years_of_experience", 12)
                .containsEntry("min_age_treated", 3)
                .containsEntry("max_age_treated", 10);
    }

    @Test
    void shouldClearOptionalFieldsSentAsNull() {
        givenCurrent(pending());

        service.update(USER_ID, body("whatsapp_number", null, "gender", null, "primary_language", null,
                "years_of_experience", null, "min_age_treated", null, "max_age_treated", null,
                "session_price_min", null, "session_price_max", null));

        assertThat(sentChanges()).containsOnlyKeys("whatsapp_number", "gender", "primary_language",
                "years_of_experience", "min_age_treated", "max_age_treated", "session_price_min",
                "session_price_max");
        assertThat(sentChanges().values()).containsOnlyNulls();
    }

    @Test
    void shouldChangeUsername() {
        givenCurrent(pending());

        service.update(USER_ID, body("username", " New.Name "));

        assertThat(sentChanges()).containsOnlyKeys("username").containsEntry("username", "new.name");
    }

    @ParameterizedTest
    @EnumSource(value = SpecialistVerificationStatus.class, names = {"PENDING", "REJECTED"})
    void shouldMoveUnverifiedSpecialistToAnotherSyndicate(SpecialistVerificationStatus status) {
        givenCurrent(row(status));
        when(syndicates.exists(OTHER_SYNDICATE_ID)).thenReturn(true);

        service.update(USER_ID, body("syndicate_id", OTHER_SYNDICATE_ID.toString(), "syndicate_member_number", "M-77"));

        assertThat(sentChanges()).containsOnlyKeys("syndicate_id", "syndicate_member_number")
                .containsEntry("syndicate_id", OTHER_SYNDICATE_ID)
                .containsEntry("syndicate_member_number", "M-77");
    }

    @Test
    void shouldReviewRejectedSpecialistAgainWhenSyndicateChanges() {
        givenCurrent(row(SpecialistVerificationStatus.REJECTED));
        when(syndicates.exists(OTHER_SYNDICATE_ID)).thenReturn(true);

        service.update(USER_ID, body("syndicate_id", OTHER_SYNDICATE_ID.toString(), "syndicate_member_number", "M-77"));

        verify(specialists).markPending(SPECIALIST_ID);
    }

    @Test
    void shouldReviewRejectedSpecialistAgainWhenMemberNumberChanges() {
        givenCurrent(row(SpecialistVerificationStatus.REJECTED));

        service.update(USER_ID, body("syndicate_member_number", "M-2002"));

        verify(specialists).markPending(SPECIALIST_ID);
    }

    @Test
    void shouldKeepSpecialistRejectedForOtherEdits() {
        givenCurrent(row(SpecialistVerificationStatus.REJECTED));

        service.update(USER_ID, body("whatsapp_number", "+96170111222"));

        verify(specialists, never()).markPending(any());
    }

    @Test
    void shouldLetVerifiedSpecialistChangeOtherFields() {
        givenCurrent(row(SpecialistVerificationStatus.ACTIVE));

        service.update(USER_ID, body("whatsapp_number", "+96170111222", "username", "new.name"));

        assertThat(sentChanges()).containsEntry("whatsapp_number", "+96170111222")
                .containsEntry("username", "new.name");
    }

    @ParameterizedTest
    @ValueSource(strings = {"username", "syndicate_member_number", "syndicate_id"})
    void shouldRejectClearingMandatoryField(String key) {
        assertInvalid(body(key, null), FieldErrors.required(key));
    }

    @ParameterizedTest
    @MethodSource("invalidNumbers")
    void shouldRejectInvalidNumbers(String key, Object value, String message) {
        givenCurrent(pending());

        assertThat(errorsOf(() -> service.update(USER_ID, body(key, value))))
                .contains(FieldErrors.invalidFormat(key, message));
        assertNothingWritten();
    }

    @Test
    void shouldRejectMaximumAgeBelowStoredMinimum() {
        assertInvalid(body("max_age_treated", 4), AGE_ORDER);
    }

    @Test
    void shouldAcceptEqualAges() {
        givenCurrent(pending());

        service.update(USER_ID, body("min_age_treated", 10, "max_age_treated", 10));

        assertThat(sentChanges()).containsEntry("min_age_treated", 10).containsEntry("max_age_treated", 10);
    }

    @Test
    void shouldRequireMemberNumberWhenSyndicateChanges() {
        assertInvalid(body("syndicate_id", OTHER_SYNDICATE_ID.toString()),
                FieldErrors.required("syndicate_member_number"));
    }

    @Test
    void shouldReportEveryInvalidField() {
        givenCurrent(pending());

        assertThat(errorsOf(() -> service.update(USER_ID,
                body("username", "ab", "gender", "x", "years_of_experience", -1))))
                .extracting(FieldError::field)
                .containsExactlyInAnyOrder("username", "gender", "years_of_experience");
        assertNothingWritten();
    }

    @Test
    void shouldLockSyndicateOfVerifiedSpecialist() {
        givenCurrent(row(SpecialistVerificationStatus.ACTIVE));

        assertApiError(() -> service.update(USER_ID,
                        body("syndicate_id", OTHER_SYNDICATE_ID.toString(), "syndicate_member_number", "M-77")),
                ErrorCode.SYNDICATE_LOCKED);
        assertNothingWritten();
    }

    @Test
    void shouldLockMemberNumberOfVerifiedSpecialist() {
        givenCurrent(row(SpecialistVerificationStatus.ACTIVE));

        assertApiError(() -> service.update(USER_ID, body("syndicate_member_number", "M-2002")),
                ErrorCode.MEMBER_NUMBER_LOCKED);
        assertNothingWritten();
    }

    @Test
    void shouldAcceptUnchangedMemberNumberOfVerifiedSpecialist() {
        givenCurrent(row(SpecialistVerificationStatus.ACTIVE));

        service.update(USER_ID, body("syndicate_member_number", " M-1001 "));

        assertThat(sentChanges()).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({
            "syndicate_id cannot change once verified,                SYNDICATE_LOCKED",
            "syndicate_member_number cannot change once verified,     MEMBER_NUMBER_LOCKED"
    })
    void shouldReportLockedFieldWhenVerifiedMeanwhile(String message, ErrorCode expected) {
        givenTheWriteFails(integrity(message));

        assertApiError(anyUpdate(), expected);
    }

    @Test
    void shouldRefuseUsernameTakenByAnotherSpecialist() {
        givenCurrent(pending());
        when(specialists.usernameTaken("new.name", SPECIALIST_ID)).thenReturn(true);

        assertApiError(() -> service.update(USER_ID, body("username", "New.Name")), ErrorCode.USERNAME_TAKEN);

        assertNothingWritten();
    }

    @Test
    void shouldRefuseMemberNumberTakenInNewSyndicate() {
        givenCurrent(pending());
        when(syndicates.exists(OTHER_SYNDICATE_ID)).thenReturn(true);
        when(specialists.memberNumberTaken(OTHER_SYNDICATE_ID, "M-77", SPECIALIST_ID)).thenReturn(true);

        assertApiError(() -> service.update(USER_ID, body("syndicate_id", OTHER_SYNDICATE_ID.toString(),
                "syndicate_member_number", "M-77")), ErrorCode.MEMBER_NUMBER_TAKEN);

        assertNothingWritten();
    }
}
