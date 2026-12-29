package com.nemouw.syndicate.staff;

import java.util.List;
import java.util.Map;
import com.nemouw.user.api.UserDirectory;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.syndicate.SyndicateLookup;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateOwnerChangeRequest;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateStaffResponse;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static com.nemouw.support.Fixtures.assertApiError;
import static com.nemouw.syndicate.staff.StaffRows.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SyndicateOwnerServiceTest {

    private final SyndicateStaffRepository staff = mock(SyndicateStaffRepository.class);
    private final UserDirectory users = mock(UserDirectory.class);
    private final SyndicateStaffAssembler assembler = new SyndicateStaffAssembler(users);
    private final SyndicateLookup syndicates = mock(SyndicateLookup.class);
    private final SyndicateOwnerService service = new SyndicateOwnerService(staff, assembler, syndicates);

    private static SyndicateOwnerChangeRequest request() {
        return new SyndicateOwnerChangeRequest(STAFF_ID);
    }

    private void assertNothingTransferred() {
        verify(staff, never()).transferOwnership(any(), any());
    }

    private void givenUserOf(SyndicateStaffRow row) {
        when(users.summaries(List.of(row.userId())))
                .thenReturn(Map.of(row.userId(), StaffRows.summary(row.userId())));
    }

    @Test
    void shouldRequireStaffId() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);

        Throwable thrown = catchThrowable(() -> service.changeOwner(SYNDICATE_ID, new SyndicateOwnerChangeRequest(null)));

        assertThat(thrown).isInstanceOf(ValidationException.class);
        assertThat(((ValidationException) thrown).fieldErrors()).containsExactly(FieldErrors.required("staff_id"));
        assertNothingTransferred();
    }

    @Test
    void shouldAnswerNotFoundForUnknownSyndicate() {
        assertApiError(() -> service.changeOwner(SYNDICATE_ID, request()), ErrorCode.NOT_FOUND);
        assertNothingTransferred();
    }

    @Test
    void shouldAnswerNotFoundForStaffOfAnotherSyndicate() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);

        assertApiError(() -> service.changeOwner(SYNDICATE_ID, request()), ErrorCode.NOT_FOUND);
        assertNothingTransferred();
    }

    @Test
    void shouldRefuseHandoverToCurrentOwner() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(staff.findInSyndicate(STAFF_ID, SYNDICATE_ID)).thenReturn(Optional.of(StaffRows.owner()));

        assertApiError(() -> service.changeOwner(SYNDICATE_ID, request()), ErrorCode.ALREADY_OWNER);
        assertNothingTransferred();
    }

    @Test
    void shouldAnswerNotFoundWithoutCurrentOwner() {
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(staff.findInSyndicate(STAFF_ID, SYNDICATE_ID)).thenReturn(Optional.of(StaffRows.member()));

        assertApiError(() -> service.changeOwner(SYNDICATE_ID, request()), ErrorCode.NOT_FOUND);
        assertNothingTransferred();
    }

    @Test
    void shouldHandOwnershipOver() {
        SyndicateStaffRow next = StaffRows.member();
        SyndicateStaffRow promoted = new SyndicateStaffRow(STAFF_ID, SYNDICATE_ID, STAFF_USER_ID, "Registrar", true,
                next.createdAt());
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(staff.findInSyndicate(STAFF_ID, SYNDICATE_ID)).thenReturn(Optional.of(next))
                .thenReturn(Optional.of(promoted));
        when(staff.findOwner(SYNDICATE_ID)).thenReturn(Optional.of(StaffRows.owner()));
        givenUserOf(promoted);

        SyndicateStaffResponse response = service.changeOwner(SYNDICATE_ID, request());

        verify(staff).transferOwnership(OWNER_STAFF_ID, STAFF_ID);
        assertThat(response.id()).isEqualTo(STAFF_ID);
        assertThat(response.owner()).isTrue();
    }

    @Test
    void shouldKeepPreviousOwnerAsStaff() {
        SyndicateStaffRow next = StaffRows.member();
        when(syndicates.exists(SYNDICATE_ID)).thenReturn(true);
        when(staff.findInSyndicate(STAFF_ID, SYNDICATE_ID)).thenReturn(Optional.of(next));
        when(staff.findOwner(SYNDICATE_ID)).thenReturn(Optional.of(StaffRows.owner()));
        givenUserOf(next);

        service.changeOwner(SYNDICATE_ID, request());

        verify(staff, never()).delete(any());
        verify(staff, never()).updateTitle(any(), any(), any());
    }
}
