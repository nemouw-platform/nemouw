package com.nemouw.syndicate.staff;

import java.util.Map;
import com.nemouw.user.api.UserDirectory;
import com.nemouw.common.enums.LocaleCode;
import com.nemouw.common.enums.UserRole;
import com.nemouw.common.exception.*;
import com.nemouw.syndicate.SyndicateLookup;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateStaffEmailRequest;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateStaffInviteRequest;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateStaffResponse;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateStaffUpdateRequest;
import com.nemouw.user.api.AccountService;
import com.nemouw.user.api.InviteService;
import com.nemouw.user.api.InviteService.Invite;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InOrder;
import org.springframework.transaction.support.TransactionCallback;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;
import java.util.Optional;

import static com.nemouw.support.Fixtures.assertApiError;
import static com.nemouw.syndicate.staff.StaffRows.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SyndicateStaffServiceTest {

    private static final Invite INVITE = new Invite(STAFF_USER_ID, "layla@order.org", null);

    private final SyndicateStaffRepository staff = mock(SyndicateStaffRepository.class);
    private final AccountService accounts = mock(AccountService.class);
    private final InviteService invites = mock(InviteService.class);
    private final UserDirectory users = mock(UserDirectory.class);
    private final SyndicateStaffAssembler assembler = new SyndicateStaffAssembler(users);
    private final TransactionTemplate tx = mock(TransactionTemplate.class);
    private final SyndicateLookup syndicates = mock(SyndicateLookup.class);
    private final SyndicateStaffService service = new SyndicateStaffService(staff, syndicates, accounts, invites, assembler, tx);

    SyndicateStaffServiceTest() {
        when(tx.execute(any())).thenAnswer(call ->
                ((TransactionCallback<?>) call.getArgument(0)).doInTransaction(null));
    }

    private static List<FieldError> errorsOf(ThrowingCallable call) {
        Throwable thrown = catchThrowable(call);
        assertThat(thrown).isInstanceOf(ValidationException.class);
        return ((ValidationException) thrown).fieldErrors();
    }

    private static SyndicateStaffInviteRequest invite(String first, String last, String email, String title) {
        return new SyndicateStaffInviteRequest(first, last, email, title);
    }

    private void givenMember() {
        SyndicateStaffRow member = StaffRows.member();
        when(staff.findInSyndicate(STAFF_ID, SYNDICATE_ID)).thenReturn(Optional.of(member));
        givenUserOf(member);
    }

    private void givenSyndicate() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
    }

    private void givenInviteCanSucceed() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(invites.createPendingAccount(any(), any(), any(), any())).thenReturn(INVITE);
        when(staff.insertMember(any(), any(), any())).thenReturn(STAFF_ID);
        givenMember();
    }

    private void assertNobodyInvited() {
        verify(invites, never()).createPendingAccount(any(), any(), any(), any());
        verify(staff, never()).insertMember(any(), any(), any());
        verify(invites, never()).sendInvite(any(), any());
    }

    private void givenUserOf(SyndicateStaffRow row) {
        when(users.summaries(List.of(row.userId())))
                .thenReturn(Map.of(row.userId(), StaffRows.summary(row.userId())));
    }

    @Test
    void shouldListStaff() {
        List<SyndicateStaffRow> rows = List.of(StaffRows.owner(), StaffRows.member());
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(staff.findBySyndicate(SYNDICATE_ID)).thenReturn(rows);
        when(users.summaries(any())).thenReturn(Map.of(
                OWNER_USER_ID, StaffRows.summary(OWNER_USER_ID),
                STAFF_USER_ID, StaffRows.summary(STAFF_USER_ID)));

        List<SyndicateStaffResponse> responses = service.list(SYNDICATE_ID);

        assertThat(responses).extracting(SyndicateStaffResponse::id).containsExactly(OWNER_STAFF_ID, STAFF_ID);
    }

    @Test
    void shouldAnswerNotFoundForUnknownSyndicate() {
        assertApiError(() -> service.list(SYNDICATE_ID), ErrorCode.NOT_FOUND);
    }

    @Test
    void shouldAnswerNotFoundForStaffOfAnotherSyndicate() {
        assertApiError(() -> service.get(SYNDICATE_ID, STAFF_ID), ErrorCode.NOT_FOUND);
    }

    @Test
    void shouldInviteStaffMember() {
        givenInviteCanSucceed();

        SyndicateStaffResponse response = service.invite(SYNDICATE_ID,
                invite(" Layla ", " Khoury ", "LAYLA@Order.org", "  Registrar  "));

        verify(invites).createPendingAccount(UserRole.SYNDICATE_STAFF, " Layla ", " Khoury ", "LAYLA@Order.org");
        verify(staff).insertMember(SYNDICATE_ID, STAFF_USER_ID, "Registrar");
        InOrder order = inOrder(tx, invites);
        order.verify(tx).execute(any());
        order.verify(invites).sendInvite(INVITE, LocaleCode.EN);
        assertThat(response.id()).isEqualTo(STAFF_ID);
        assertThat(response.owner()).isFalse();
    }

    @Test
    void shouldReportEveryMissingField() {
        givenSyndicate();

        assertThat(errorsOf(() -> service.invite(SYNDICATE_ID, invite(null, null, null, null))))
                .containsExactlyInAnyOrder(FieldErrors.required("first_name"), FieldErrors.required("last_name"),
                        FieldErrors.required("email"), FieldErrors.required("title"));

        assertNobodyInvited();
    }

    @Test
    void shouldRefuseTakenEmail() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(invites.createPendingAccount(any(), any(), any(), any())).thenThrow(Errors.emailTaken());

        assertApiError(() -> service.invite(SYNDICATE_ID, invite("Layla", "Khoury", "a@b.org", "Registrar")),
                ErrorCode.EMAIL_TAKEN);
        verify(staff, never()).insertMember(any(), any(), any());
        verify(invites, never()).sendInvite(any(), any());
    }

    @Test
    void shouldUpdateTitle() {
        givenMember();
        when(staff.updateTitle(STAFF_ID, SYNDICATE_ID, "Registrar")).thenReturn(true);

        SyndicateStaffResponse response = service.updateTitle(SYNDICATE_ID, STAFF_ID,
                new SyndicateStaffUpdateRequest(" \u00A0Registrar "));

        verify(staff).updateTitle(STAFF_ID, SYNDICATE_ID, "Registrar");
        assertThat(response.id()).isEqualTo(STAFF_ID);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "   ", "\u00A0"})
    void shouldRequireTitle(String blank) {
        givenMember();

        assertThat(errorsOf(() -> service.updateTitle(SYNDICATE_ID, STAFF_ID,
                new SyndicateStaffUpdateRequest(blank)))).containsExactly(FieldErrors.required("title"));
        verify(staff, never()).updateTitle(any(), any(), any());
    }

    @Test
    void shouldResendInviteToNewEmail() {
        givenMember();
        when(invites.changePendingEmail(STAFF_USER_ID, "New@Order.org")).thenReturn(INVITE);

        SyndicateStaffResponse response = service.changePendingEmail(SYNDICATE_ID, STAFF_ID,
                new SyndicateStaffEmailRequest("New@Order.org"));

        InOrder order = inOrder(tx, invites);
        order.verify(tx).execute(any());
        order.verify(invites).sendInvite(INVITE, LocaleCode.EN);
        assertThat(response.id()).isEqualTo(STAFF_ID);
    }

    @ParameterizedTest
    @ValueSource(strings = {"ACCOUNT_ALREADY_ACTIVE", "EMAIL_TAKEN"})
    void shouldSendNoInviteWhenEmailCannotBeChanged(String code) {
        givenMember();
        ApiException failure = new ApiException(ErrorCode.valueOf(code));
        when(invites.changePendingEmail(any(), any())).thenThrow(failure);

        assertThat(catchThrowable(() -> service.changePendingEmail(SYNDICATE_ID, STAFF_ID,
                new SyndicateStaffEmailRequest("a@b.org")))).isSameAs(failure);
        verify(invites, never()).sendInvite(any(), any());
    }

    @Test
    void shouldRemoveStaffMemberAndAccount() {
        givenMember();

        service.remove(SYNDICATE_ID, STAFF_ID);

        verify(staff).delete(STAFF_ID);
        verify(accounts).deleteAccount(STAFF_USER_ID, UserRole.SYNDICATE_STAFF);
    }

    @Test
    void shouldRefuseToRemoveOwner() {
        when(staff.findInSyndicate(OWNER_STAFF_ID, SYNDICATE_ID)).thenReturn(Optional.of(StaffRows.owner()));

        assertApiError(() -> service.remove(SYNDICATE_ID, OWNER_STAFF_ID), ErrorCode.OWNER_CANNOT_BE_REMOVED);
        verify(staff, never()).delete(any());
        verify(accounts, never()).deleteAccount(any(), any());
    }

    @Test
    void shouldAnswerNotFoundWhenRemovingStaffOfAnotherSyndicate() {
        assertApiError(() -> service.remove(SYNDICATE_ID, STAFF_ID), ErrorCode.NOT_FOUND);
        verify(staff, never()).delete(any());
        verify(accounts, never()).deleteAccount(any(), any());
    }
}
