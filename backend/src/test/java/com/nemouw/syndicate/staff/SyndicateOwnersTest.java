package com.nemouw.syndicate.staff;

import java.util.List;
import java.util.Map;
import com.nemouw.user.api.UserDirectory;
import com.nemouw.syndicate.staff.SyndicateStaffDtos.SyndicateStaffResponse;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static com.nemouw.syndicate.staff.StaffRows.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class SyndicateOwnersTest {

    private final SyndicateStaffRepository staff = mock(SyndicateStaffRepository.class);
    private final UserDirectory users = mock(UserDirectory.class);
    private final SyndicateStaffAssembler assembler = new SyndicateStaffAssembler(users);
    private final SyndicateOwners owners = new SyndicateOwners(staff, assembler);

    private void givenUserOf(SyndicateStaffRow row) {
        when(users.summaries(List.of(row.userId())))
                .thenReturn(Map.of(row.userId(), StaffRows.summary(row.userId())));
    }

    @Test
    void shouldRegisterOwner() {
        SyndicateStaffRow row = StaffRows.owner();
        when(staff.insertOwner(SYNDICATE_ID, OWNER_USER_ID)).thenReturn(OWNER_STAFF_ID);
        when(staff.findInSyndicate(OWNER_STAFF_ID, SYNDICATE_ID)).thenReturn(Optional.of(row));
        givenUserOf(row);

        SyndicateStaffResponse response = owners.addOwner(SYNDICATE_ID, OWNER_USER_ID);

        verify(staff).insertOwner(SYNDICATE_ID, OWNER_USER_ID);
        assertThat(response.id()).isEqualTo(OWNER_STAFF_ID);
        assertThat(response.owner()).isTrue();
    }

    @Test
    void shouldFindCurrentOwner() {
        SyndicateStaffRow row = StaffRows.owner();
        when(staff.findOwner(SYNDICATE_ID)).thenReturn(Optional.of(row));
        givenUserOf(row);

        assertThat(owners.findOwner(SYNDICATE_ID)).hasValueSatisfying(owner -> assertThat(owner.owner()).isTrue());
    }

    @Test
    void shouldFindNoOwnerForSyndicateWithoutOne() {
        assertThat(owners.findOwner(SYNDICATE_ID)).isEmpty();
    }
}
