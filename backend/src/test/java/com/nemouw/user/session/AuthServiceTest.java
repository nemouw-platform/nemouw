package com.nemouw.user.session;

import com.nemouw.support.ShippedProperties;
import com.nemouw.user.identity.TestPasswordHasher;
import com.nemouw.user.session.SessionDtos.LoginRequest;
import com.nemouw.user.identity.PasswordHasher;
import com.nemouw.user.session.SessionRepository.ReplayedSession;
import com.nemouw.user.session.SessionRepository.RotatedSession;
import com.nemouw.user.identity.UserRepository;
import com.nemouw.user.identity.UserRepository.LoginRow;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.support.Fixtures.RecordingTransactions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.Optional;

import static com.nemouw.support.Fixtures.EMAIL;
import static com.nemouw.support.Fixtures.PASSWORD;
import static com.nemouw.support.Fixtures.SESSION_ID;
import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.assertApiError;
import static com.nemouw.support.Fixtures.clientInfo;
import static com.nemouw.support.Fixtures.fixedClock;
import static com.nemouw.support.Fixtures.props;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class AuthServiceTest {

    private static final String REFRESH_TOKEN = "Hq7-Lm2_Xv9Tn4Rb1Zp8Cw5Kd3Fs0Ja6Ye2Ui7OgBnM";

    /** One real Argon2 hasher for the whole class: it hashes a dummy on construction, which is slow by design. */
    private static final PasswordHasher REAL_HASHER = TestPasswordHasher.real();
    private static final String PASSWORD_HASH = REAL_HASHER.hash(PASSWORD);

    private final UserRepository users = mock(UserRepository.class);
    private final SessionRepository sessionRepo = mock(SessionRepository.class);
    private final PasswordHasher hasher = spy(REAL_HASHER);
    private final RecordingTransactions tx = new RecordingTransactions();
    private final SessionService sessions = new SessionService(props(),
            ShippedProperties.bind("app.user.session", SessionProperties.class),
            sessionRepo, Jwts.encoder(), fixedClock());
    private final AuthService service = new AuthService(users, hasher, sessions, tx.template());

    private static LoginRow loginRow(String status, String hash) {
        return new LoginRow(USER_ID, status, "specialist", hash);
    }

    private void accountExists(String status, String hash) {
        when(users.findLoginByIdentifier(EMAIL)).thenReturn(Optional.of(loginRow(status, hash)));
        when(sessionRepo.insert(any(), any(), any(), anyInt())).thenReturn(SESSION_ID);
    }

    @Test
    void shouldLogInWithCorrectPassword() {
        accountExists("active", PASSWORD_HASH);

        IssuedSession session = service.login(new LoginRequest(EMAIL, PASSWORD), clientInfo());

        assertThat(session.userId()).isEqualTo(USER_ID);
        assertThat(session.role()).isEqualTo("specialist");
        assertThat(session.accessToken()).isNotBlank();
        assertThat(session.refreshToken()).hasSize(43);
        verify(sessionRepo).insert(eq(USER_ID), anyString(), eq(clientInfo()), eq(props().security().refreshTtlDays()));
    }

    @Test
    void shouldNormalizeIdentifier() {
        accountExists("active", PASSWORD_HASH);

        service.login(new LoginRequest("  Amira.Haddad@ClinicMail.org ", PASSWORD), clientInfo());

        verify(users).findLoginByIdentifier("amira.haddad@clinicmail.org");
    }

    @Test
    void shouldRejectWrongPassword() {
        accountExists("active", PASSWORD_HASH);

        assertApiError(() -> service.login(new LoginRequest(EMAIL, PASSWORD + "x"), clientInfo()),
                ErrorCode.INVALID_CREDENTIALS);

        verify(users, never()).touchLastLogin(any());
        verify(sessionRepo, never()).insert(any(), any(), any(), anyInt());
    }

    @Test
    void shouldRejectUnknownAccountLikeWrongPassword() {
        assertApiError(() -> service.login(new LoginRequest(EMAIL, PASSWORD), clientInfo()),
                ErrorCode.INVALID_CREDENTIALS);

        verify(hasher).verifyDummy(PASSWORD);
    }

    @Test
    void shouldRejectAccountWithoutPassword() {
        accountExists("pending", null);

        assertApiError(() -> service.login(new LoginRequest(EMAIL, PASSWORD), clientInfo()),
                ErrorCode.INVALID_CREDENTIALS);

        verify(hasher).verifyDummy(PASSWORD);
    }

    @ParameterizedTest
    @CsvSource({"pending, ACCOUNT_NOT_VERIFIED", "suspended, ACCOUNT_SUSPENDED", "deleted, INVALID_CREDENTIALS"})
    void shouldBlockNonActiveAccountAfterCorrectPassword(String status, ErrorCode expected) {
        accountExists(status, PASSWORD_HASH);

        assertApiError(() -> service.login(new LoginRequest(EMAIL, PASSWORD), clientInfo()), expected);

        verify(sessionRepo, never()).insert(any(), any(), any(), anyInt());
    }

    @ParameterizedTest
    @ValueSource(strings = {"pending", "suspended", "deleted"})
    void shouldHideAccountStatusWhenPasswordIsWrong(String status) {
        accountExists(status, PASSWORD_HASH);

        assertApiError(() -> service.login(new LoginRequest(EMAIL, PASSWORD + "x"), clientInfo()),
                ErrorCode.INVALID_CREDENTIALS);
    }

    @Test
    void shouldReportEveryMissingField() {
        assertThatThrownBy(() -> service.login(new LoginRequest("   ", null), clientInfo()))
                .isInstanceOfSatisfying(ValidationException.class, e -> assertThat(e.fieldErrors())
                        .containsExactly(FieldErrors.required("identifier"), FieldErrors.required("password")));

        verifyNoInteractions(users);
    }

    @Test
    void shouldRotateRefreshToken() {
        when(sessionRepo.rotate(any(), any())).thenReturn(Optional.of(new RotatedSession(SESSION_ID, USER_ID, "specialist")));

        IssuedSession rotated = service.refresh(REFRESH_TOKEN);

        assertThat(rotated.userId()).isEqualTo(USER_ID);
        assertThat(rotated.refreshToken()).isNotEqualTo(REFRESH_TOKEN);
        assertThat(tx.commits()).isEqualTo(1);
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   ", "\t"})
    void shouldRejectMissingRefreshToken(String token) {
        assertApiError(() -> service.refresh(token), ErrorCode.INVALID_TOKEN);

        verifyNoInteractions(sessionRepo);
    }

    @Test
    void shouldRejectUnknownRefreshToken() {
        assertApiError(() -> service.refresh(REFRESH_TOKEN), ErrorCode.INVALID_TOKEN);

        verify(sessionRepo, never()).revoke(any());
    }

    @Test
    void shouldRevokeSessionWhenRefreshTokenIsReplayed() {
        when(sessionRepo.findByPreviousHash(any(), anyInt()))
                .thenReturn(Optional.of(new ReplayedSession(SESSION_ID, USER_ID, false)));

        assertApiError(() -> service.refresh(REFRESH_TOKEN), ErrorCode.INVALID_TOKEN);

        verify(sessionRepo).revoke(SESSION_ID);
        assertThat(tx.commits()).as("the revoke must commit even though the request fails").isEqualTo(1);
        assertThat(tx.rollbacks()).isZero();
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   "})
    void shouldLogOutWithoutRefreshToken(String token) {
        service.logout(token);

        verifyNoInteractions(sessionRepo);
    }

    @Test
    void shouldRevokeSessionOnLogout() {
        service.logout(" " + REFRESH_TOKEN + " ");

        verify(sessionRepo).revokeByHash(SessionService.sha256(REFRESH_TOKEN));
    }

    @Test
    void shouldRejectNullCharacterInIdentifier() {
        assertThatThrownBy(() -> service.login(new LoginRequest("amira\0haddad", PASSWORD), clientInfo()))
                .isInstanceOf(ValidationException.class);

        verifyNoInteractions(users);
    }
}
