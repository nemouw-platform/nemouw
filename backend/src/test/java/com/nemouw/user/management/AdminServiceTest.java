package com.nemouw.user.management;

import com.nemouw.common.enums.LocaleCode;
import com.nemouw.common.enums.UserRole;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.Errors;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.support.Fixtures.RecordingTransactions;
import com.nemouw.user.api.AccountService;
import com.nemouw.user.api.InviteService;
import com.nemouw.user.api.InviteService.Invite;
import com.nemouw.user.api.UserSummary;
import com.nemouw.user.management.ManagementDtos.AdminInviteRequest;
import com.nemouw.user.token.VerificationTokens.IssuedResetToken;
import org.junit.jupiter.api.Test;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AdminServiceTest {
    private static final UUID ADMIN_ID = USER_ID;
    private static final UUID ACTOR_ID = OTHER_USER_ID;
    private static final AdminInviteRequest REQUEST = new AdminInviteRequest("Amira", "Haddad", EMAIL);

    private final ManagedUserRepository users = mock(ManagedUserRepository.class);
    private final AccountService accounts = mock(AccountService.class);
    private final InviteService invites = mock(InviteService.class);
    private final RecordingTransactions tx = new RecordingTransactions();
    private final AdminService service = new AdminService(users, accounts, invites, tx.template());

    private static ManagedUserRow row(String role, String status) {
        return new ManagedUserRow(ADMIN_ID, "Amira", "Haddad", EMAIL, role, status, null, null,
                OffsetDateTime.parse("2026-01-10T08:00:00Z"), null, null);
    }

    @Test
    void shouldEmailInviteOnlyAfterCommit() {
        Invite invite = new Invite(ADMIN_ID, EMAIL,
                new IssuedResetToken("invite-token", OffsetDateTime.parse("2026-10-25T09:15:30Z")));
        when(invites.createPendingAccount(UserRole.ADMIN, "Amira", "Haddad", EMAIL)).thenReturn(invite);
        when(users.findById(ADMIN_ID)).thenReturn(Optional.of(row("admin", "pending")));
        doAnswer(call -> {
            assertThat(tx.commits()).isEqualTo(1);
            return null;
        }).when(invites).sendInvite(any(), any());

        UserSummary admin = service.invite(REQUEST);

        assertThat(admin).isEqualTo(row("admin", "pending").summary());
        verify(invites).sendInvite(invite, LocaleCode.EN);
    }

    @Test
    void shouldSendNoInviteWhenEmailIsTaken() {
        when(invites.createPendingAccount(any(), any(), any(), any())).thenThrow(Errors.emailTaken());

        assertApiError(() -> service.invite(REQUEST), ErrorCode.EMAIL_TAKEN);

        assertThat(tx.rollbacks()).isEqualTo(1);
        verify(invites, never()).sendInvite(any(), any());
    }

    @Test
    void shouldReportEveryInvalidInviteField() {
        AdminInviteRequest request = new AdminInviteRequest(" ", "a".repeat(101), "not-an-email");

        assertThatThrownBy(() -> service.invite(request)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).containsExactlyInAnyOrder(FieldErrors.required("first_name"),
                        FieldErrors.tooLong("last_name", 100), FieldErrors.mustBeEmail("email")));

        verifyNoInteractions(invites);
    }

    @Test
    void shouldSuspendAnotherAdmin() {
        when(users.lockById(ADMIN_ID)).thenReturn(Optional.of(row("admin", "active")));
        when(users.findById(ADMIN_ID)).thenReturn(Optional.of(row("admin", "suspended")));

        UserSummary suspended = service.suspend(ADMIN_ID, ACTOR_ID);

        verify(accounts).suspend(ADMIN_ID);
        assertThat(suspended).isEqualTo(row("admin", "suspended").summary());
    }

    @Test
    void shouldRefuseToSuspendOwnAccount() {
        when(users.lockById(ADMIN_ID)).thenReturn(Optional.of(row("admin", "active")));

        assertApiError(() -> service.suspend(ADMIN_ID, ADMIN_ID), ErrorCode.INVALID_TARGET);

        verifyNoInteractions(accounts);
    }

    @Test
    void shouldRefuseToSuspendPendingAdmin() {
        when(users.lockById(ADMIN_ID)).thenReturn(Optional.of(row("admin", "pending")));

        assertApiError(() -> service.suspend(ADMIN_ID, ACTOR_ID), ErrorCode.INVALID_TARGET);

        verifyNoInteractions(accounts);
    }

    @Test
    void shouldUnsuspendAdmin() {
        when(users.lockById(ADMIN_ID)).thenReturn(Optional.of(row("admin", "suspended")));
        when(users.findById(ADMIN_ID)).thenReturn(Optional.of(row("admin", "active")));

        UserSummary admin = service.unsuspend(ADMIN_ID);

        verify(accounts).unsuspend(ADMIN_ID);
        assertThat(admin).isEqualTo(row("admin", "active").summary());
    }

    @Test
    void shouldTreatNonAdminAccountsAsNotFound() {
        when(users.findById(ADMIN_ID)).thenReturn(Optional.of(row("specialist", "active")));
        when(users.lockById(ADMIN_ID)).thenReturn(Optional.of(row("specialist", "active")));

        assertApiError(() -> service.get(ADMIN_ID), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.suspend(ADMIN_ID, ACTOR_ID), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.unsuspend(ADMIN_ID), ErrorCode.NOT_FOUND);

        verifyNoInteractions(accounts);
    }
}
