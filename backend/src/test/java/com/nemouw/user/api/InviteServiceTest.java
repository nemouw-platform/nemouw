package com.nemouw.user.api;

import com.nemouw.common.enums.LocaleCode;
import com.nemouw.common.enums.UserRole;
import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.mail.EmailSender;
import com.nemouw.user.api.InviteService.Invite;
import com.nemouw.user.identity.UserRepository;
import com.nemouw.user.identity.UserRepository.EmailIdentity;
import com.nemouw.user.token.VerificationPurpose;
import com.nemouw.user.token.VerificationTokens;
import com.nemouw.user.token.VerificationTokens.IssuedResetToken;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.InOrder;
import org.springframework.dao.DuplicateKeyException;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Optional;

import static com.nemouw.support.Fixtures.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class InviteServiceTest {
    private static final String NEW_EMAIL = "amira.h@clinicmail.org";
    private static final IssuedResetToken TOKEN =
            new IssuedResetToken("invite-token", OffsetDateTime.parse("2026-10-25T09:15:30Z"));

    private final UserRepository users = mock(UserRepository.class);
    private final VerificationTokens tokens = mock(VerificationTokens.class);
    private final EmailSender emailSender = mock(EmailSender.class);
    private final InviteService service = new InviteService(users, tokens, emailSender);

    private static EmailIdentity identity(String email) {
        return new EmailIdentity(IDENTIFIER_ID, USER_ID, email, "pending", "admin");
    }

    @Test
    void shouldCreatePendingAccountWithCleanedInput() {
        when(users.insertUser(UserRole.ADMIN, "Amira", "Haddad")).thenReturn(USER_ID);
        when(users.insertEmailIdentifier(USER_ID, EMAIL)).thenReturn(IDENTIFIER_ID);
        when(tokens.issueInviteToken(USER_ID, IDENTIFIER_ID)).thenReturn(Optional.of(TOKEN));

        Invite invite = service.createPendingAccount(UserRole.ADMIN, " Amira ", " Haddad ", " Amira.Haddad@ClinicMail.org ");

        assertThat(invite).isEqualTo(new Invite(USER_ID, EMAIL, TOKEN));
    }

    @Test
    void shouldRejectInviteForTakenEmail() {
        when(users.findByEmail(EMAIL)).thenReturn(Optional.of(identity(EMAIL)));

        assertApiError(() -> service.createPendingAccount(UserRole.ADMIN, "Amira", "Haddad", EMAIL),
                ErrorCode.EMAIL_TAKEN);

        verify(users, never()).insertUser(any(), any(), any());
    }

    @Test
    void shouldAnswerEmailTakenWhenTwoInvitesRace() {
        when(users.insertUser(any(), any(), any())).thenReturn(USER_ID);
        when(users.insertEmailIdentifier(USER_ID, EMAIL)).thenThrow(new DuplicateKeyException("identifier"));

        assertApiError(() -> service.createPendingAccount(UserRole.ADMIN, "Amira", "Haddad", EMAIL),
                ErrorCode.EMAIL_TAKEN);
    }

    @Test
    void shouldReplaceOldLinkWhenPendingEmailChanges() {
        when(users.lockStatus(USER_ID)).thenReturn(Optional.of(UserStatus.PENDING));
        when(users.findPrimaryEmail(USER_ID)).thenReturn(Optional.of(identity(EMAIL)));
        when(tokens.issueInviteToken(USER_ID, IDENTIFIER_ID)).thenReturn(Optional.of(TOKEN));

        Invite invite = service.changePendingEmail(USER_ID, NEW_EMAIL);

        assertThat(invite).isEqualTo(new Invite(USER_ID, NEW_EMAIL, TOKEN));
        verify(users).updateEmail(IDENTIFIER_ID, NEW_EMAIL);
        // The order is the contract: issuing first would be blocked by the cooldown of the old link.
        InOrder order = inOrder(tokens);
        order.verify(tokens).revoke(USER_ID, VerificationPurpose.PASSWORD_RESET);
        order.verify(tokens).issueInviteToken(USER_ID, IDENTIFIER_ID);
    }

    @Test
    void shouldOnlyResendWhenEmailIsUnchanged() {
        when(users.lockStatus(USER_ID)).thenReturn(Optional.of(UserStatus.PENDING));
        when(users.findPrimaryEmail(USER_ID)).thenReturn(Optional.of(identity(EMAIL)));
        when(tokens.issueInviteToken(USER_ID, IDENTIFIER_ID)).thenReturn(Optional.of(TOKEN));

        Invite invite = service.changePendingEmail(USER_ID, EMAIL.toUpperCase());

        assertThat(invite.email()).isEqualTo(EMAIL);
        verify(users, never()).updateEmail(any(), any());
    }

    @Test
    void shouldKeepOldLinkWhenNewEmailIsTaken() {
        when(users.lockStatus(USER_ID)).thenReturn(Optional.of(UserStatus.PENDING));
        when(users.findPrimaryEmail(USER_ID)).thenReturn(Optional.of(identity(EMAIL)));
        when(users.findByEmail(NEW_EMAIL)).thenReturn(Optional.of(identity(NEW_EMAIL)));

        assertApiError(() -> service.changePendingEmail(USER_ID, NEW_EMAIL), ErrorCode.EMAIL_TAKEN);

        verify(users, never()).updateEmail(any(), any());
        verifyNoInteractions(tokens);
    }

    @ParameterizedTest
    @EnumSource(value = UserStatus.class, names = "PENDING", mode = EnumSource.Mode.EXCLUDE)
    void shouldRefuseEmailChangeAfterActivation(UserStatus status) {
        when(users.lockStatus(USER_ID)).thenReturn(Optional.of(status));

        assertApiError(() -> service.changePendingEmail(USER_ID, NEW_EMAIL), ErrorCode.ACCOUNT_ALREADY_ACTIVE);

        verify(users, never()).updateEmail(any(), any());
    }

    @Test
    void shouldAnswerNotFoundForUnknownAccount() {
        when(users.lockStatus(USER_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.changePendingEmail(USER_ID, NEW_EMAIL), ErrorCode.NOT_FOUND);
    }

    @Test
    void shouldEmailInviteLink() {
        when(tokens.inviteTtl()).thenReturn(Duration.ofHours(24));

        service.sendInvite(new Invite(USER_ID, EMAIL, TOKEN), LocaleCode.EN);

        verify(emailSender).sendInvite(EMAIL, "invite-token", Duration.ofHours(24), LocaleCode.EN);
    }
}
