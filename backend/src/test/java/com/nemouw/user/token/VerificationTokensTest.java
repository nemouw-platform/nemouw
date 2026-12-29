package com.nemouw.user.token;

import com.nemouw.common.config.AppProperties;
import com.nemouw.support.ShippedProperties;
import com.nemouw.user.token.VerificationTokenRepository.ClaimedToken;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;

import static com.nemouw.support.Fixtures.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class VerificationTokensTest {

    private static final TokenProperties TOKEN_PROPS =
            ShippedProperties.bind("app.user.token", TokenProperties.class);
    private static final int OTP_MAX_ATTEMPTS = TOKEN_PROPS.maxOtpAttempts();

    private static final String CODE = "482913";
    private static final String RESET_TOKEN =
            "Zx9-Kq2_mT7vLb4NwR1pYc8HdJ5sUe0AfG3iOa6BkQ";

    // Independently calculated HMAC-SHA256 test vectors.
    private static final String EXPECTED_CODE_HASH =
            "c079310d86c90c156986f8397779eba2f1f896ceee527266a710fa5970fba054";

    private static final OffsetDateTime EXPIRES =
            OffsetDateTime.parse("2026-10-24T09:25:30Z");

    private final VerificationTokenRepository repo =
            mock(VerificationTokenRepository.class);

    private final VerificationTokens service =
            new VerificationTokens(repo, TOKEN_PROPS, props());

    private static VerificationTokens withSecret(
            VerificationTokenRepository repository,
            String secret
    ) {
        AppProperties base = props();

        AppProperties.Security security = new AppProperties.Security(
                base.security().jwtSecret(),
                secret,
                base.security().analyticsHashSecret(),
                base.security().cookieSecure(),
                base.security().trustProxy(),
                base.security().accessTtlSeconds(),
                base.security().refreshTtlDays()
        );

        return new VerificationTokens(
                repository,
                TOKEN_PROPS,
                new AppProperties(
                        security,
                        base.cors(),
                        base.rateLimit(),
                        base.mail()
                )
        );
    }

    /** The shipped token settings with only the dev fixed OTP swapped. */
    private static TokenProperties withFixedOtp(String fixedOtp) {
        return new TokenProperties(
                TOKEN_PROPS.maxOtpAttempts(),
                TOKEN_PROPS.inviteTtl(),
                TOKEN_PROPS.otp(),
                TOKEN_PROPS.reset(),
                fixedOtp
        );
    }

    private void allowIssuance(VerificationPurpose purpose) {
        when(repo.upsertIfAllowed(
                any(),
                any(),
                eq(purpose),
                anyString()
        )).thenReturn(Optional.of(EXPIRES));
    }

    private String captureStoredHash(VerificationPurpose purpose) {
        ArgumentCaptor<String> captor =
                ArgumentCaptor.forClass(String.class);

        verify(repo).upsertIfAllowed(
                eq(USER_ID),
                eq(IDENTIFIER_ID),
                eq(purpose),
                captor.capture()
        );

        return captor.getValue();
    }

    private VerificationTokens fileModeService(String fixedOtp) {
        return new VerificationTokens(
                repo,
                withFixedOtp(fixedOtp),
                propsWithMailDelivery(AppProperties.Mail.Delivery.FILE)
        );
    }

    @Test
    void shouldIssueInviteTokenWithInviteLifetime() {
        when(repo.upsertIfAllowed(any(), any(), eq(VerificationPurpose.PASSWORD_RESET), anyString(), anyInt()))
                .thenReturn(Optional.of(EXPIRES));

        service.issueInviteToken(USER_ID, IDENTIFIER_ID).orElseThrow();

        verify(repo).upsertIfAllowed(eq(USER_ID), eq(IDENTIFIER_ID),
                eq(VerificationPurpose.PASSWORD_RESET), anyString(), eq(86_400));
    }

    @Test
    void shouldStoreOnlyHashOfOtp() {
        allowIssuance(VerificationPurpose.SIGNUP_OTP);

        VerificationTokens.IssuedOtp issued =
                service.issueSignupOtp(
                        USER_ID,
                        IDENTIFIER_ID
                ).orElseThrow();

        String storedHash =
                captureStoredHash(VerificationPurpose.SIGNUP_OTP);

        assertThat(storedHash)
                .matches("[0-9a-f]{64}")
                .isNotEqualTo(issued.code());

        // The stored hash must authenticate the issued code.
        when(repo.claimAttempt(
                USER_ID,
                VerificationPurpose.SIGNUP_OTP,
                OTP_MAX_ATTEMPTS
        )).thenReturn(Optional.of(
                new ClaimedToken(TOKEN_ID, storedHash)
        ));

        assertThat(service.consumeSignupOtp(
                USER_ID,
                issued.code()
        )).isTrue();

        verify(repo).delete(TOKEN_ID);
    }

    @Test
    void shouldStoreOnlyHashOfResetToken() {
        allowIssuance(VerificationPurpose.PASSWORD_RESET);

        VerificationTokens.IssuedResetToken issued =
                service.issueResetToken(
                        USER_ID,
                        IDENTIFIER_ID
                ).orElseThrow();

        String storedHash =
                captureStoredHash(VerificationPurpose.PASSWORD_RESET);

        assertThat(storedHash)
                .matches("[0-9a-f]{64}")
                .isNotEqualTo(issued.token());

        when(repo.findLiveIdentifier(
                VerificationPurpose.PASSWORD_RESET,
                storedHash
        )).thenReturn(Optional.of(EMAIL));

        assertThat(service.findLiveResetEmail(issued.token()))
                .contains(EMAIL);
    }

    @Test
    void shouldConsumeMatchingOtpOnce() {
        when(repo.claimAttempt(
                USER_ID,
                VerificationPurpose.SIGNUP_OTP,
                OTP_MAX_ATTEMPTS
        )).thenReturn(Optional.of(
                new ClaimedToken(TOKEN_ID, EXPECTED_CODE_HASH)
        ));

        assertThat(service.consumeSignupOtp(USER_ID, CODE))
                .isTrue();

        verify(repo).delete(TOKEN_ID);
    }

    @Test
    void shouldRejectWrongCodeAndWrongUser() {
        when(repo.claimAttempt(
                any(),
                eq(VerificationPurpose.SIGNUP_OTP),
                eq(OTP_MAX_ATTEMPTS)
        )).thenReturn(Optional.of(
                new ClaimedToken(TOKEN_ID, EXPECTED_CODE_HASH)
        ));

        assertThat(service.consumeSignupOtp(
                USER_ID,
                "482914"
        )).isFalse();

        assertThat(service.consumeSignupOtp(
                OTHER_USER_ID,
                CODE
        )).isFalse();

        verify(repo, never()).delete(any());
    }

    @Test
    void shouldRejectOtpHashedWithAnotherSecret() {
        VerificationTokens rotated =
                withSecret(repo, OTHER_SECRET);

        when(repo.claimAttempt(
                USER_ID,
                VerificationPurpose.SIGNUP_OTP,
                OTP_MAX_ATTEMPTS
        )).thenReturn(Optional.of(
                new ClaimedToken(TOKEN_ID, EXPECTED_CODE_HASH)
        ));

        assertThat(rotated.consumeSignupOtp(
                USER_ID,
                CODE
        )).isFalse();

        verify(repo, never()).delete(any());
    }

    @Test
    void shouldReturnNothingWhenOtpIsThrottled() {
        when(repo.upsertIfAllowed(
                any(),
                any(),
                eq(VerificationPurpose.SIGNUP_OTP),
                anyString()
        )).thenReturn(Optional.empty());

        assertThat(service.issueSignupOtp(
                USER_ID,
                IDENTIFIER_ID
        )).isEmpty();
    }

    @Test
    void shouldReturnNothingWhenResetTokenIsThrottled() {
        when(repo.upsertIfAllowed(
                any(),
                any(),
                eq(VerificationPurpose.PASSWORD_RESET),
                anyString()
        )).thenReturn(Optional.empty());

        assertThat(service.issueResetToken(
                USER_ID,
                IDENTIFIER_ID
        )).isEmpty();
    }

    @Test
    void shouldReturnNothingForUnknownResetToken() {
        assertThat(service.findLiveResetEmail(RESET_TOKEN))
                .isEmpty();
    }

    @Test
    void shouldIssueFixedDevelopmentCode() {
        allowIssuance(VerificationPurpose.SIGNUP_OTP);
        VerificationTokens fixed = fileModeService("123456");

        VerificationTokens.IssuedOtp first = fixed.issueSignupOtp(USER_ID, IDENTIFIER_ID).orElseThrow();
        VerificationTokens.IssuedOtp second = fixed.issueSignupOtp(USER_ID, IDENTIFIER_ID).orElseThrow();

        assertThat(first.code()).isEqualTo("123456");
        assertThat(second.code()).isEqualTo("123456");

        ArgumentCaptor<String> hashes = ArgumentCaptor.forClass(String.class);
        verify(repo, times(2)).upsertIfAllowed(
                eq(USER_ID), eq(IDENTIFIER_ID), eq(VerificationPurpose.SIGNUP_OTP), hashes.capture());
        when(repo.claimAttempt(USER_ID, VerificationPurpose.SIGNUP_OTP, OTP_MAX_ATTEMPTS))
                .thenReturn(Optional.of(new ClaimedToken(TOKEN_ID, hashes.getAllValues().getFirst())));

        assertThat(fixed.consumeSignupOtp(USER_ID, "654321")).isFalse();   // any other code still fails
        verify(repo, never()).delete(any());

        assertThat(fixed.consumeSignupOtp(USER_ID, "123456")).isTrue();
        verify(repo).delete(TOKEN_ID);
    }

    @Test
    void shouldKeepCodesRandomWithoutFixedCode() {
        allowIssuance(VerificationPurpose.SIGNUP_OTP);
        VerificationTokens random = fileModeService("");

        List<String> codes = IntStream.range(0, 200)
                .mapToObj(i -> random.issueSignupOtp(USER_ID, IDENTIFIER_ID).orElseThrow().code())
                .toList();

        assertThat(codes.stream().distinct().count()).isGreaterThan(150);
    }

    @ParameterizedTest
    @ValueSource(strings = {"12ab", "12345", "1234567", "12 456"})
    void shouldRefuseFixedCodeThatIsNotSixDigits(String value) {
        assertThatThrownBy(() -> fileModeService(value))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("digits");
    }
}
