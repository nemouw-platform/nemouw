package com.nemouw.specialist.management;

import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.specialist.management.SpecialistManagementDtos.SpecialistManagementPage;
import com.nemouw.specialist.management.SpecialistManagementDtos.SpecialistManagementRow;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;
import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class SpecialistManagementServiceTest {
    private static final UUID SYNDICATE = UUID.fromString("22222222-2222-2222-2222-222222222222");

    private final ManagedSpecialistRepository repository = mock(ManagedSpecialistRepository.class);
    private final SpecialistManagementService service = new SpecialistManagementService(repository);

    private static ManagedSpecialistRow row() {
        return new ManagedSpecialistRow(UUID.randomUUID(), "dr.jane", SYNDICATE, "M-1", UUID.randomUUID(),
                "pending", "active", 2, OffsetDateTime.parse("2026-01-01T00:00:00Z"));
    }

    @Test
    void answersNotFoundForAnUnknownSyndicateWithoutSearching() {
        when(repository.syndicateExists(SYNDICATE)).thenReturn(false);

        assertApiError(() -> service.listForSyndicate(SYNDICATE, new LinkedMultiValueMap<>()), ErrorCode.NOT_FOUND);
        verify(repository, never()).search(any(), anyInt(), anyInt());
    }

    @Test
    void restrictsASyndicateListToThatSyndicate() {
        when(repository.syndicateExists(SYNDICATE)).thenReturn(true);

        service.listForSyndicate(SYNDICATE, new LinkedMultiValueMap<>());

        verify(repository).count(argThat(filter -> SYNDICATE.equals(filter.syndicateId())));
    }

    @Test
    void buildsAPageWithTheTotalAndTheRequestedPaging() {
        var params = new LinkedMultiValueMap<String, String>();
        params.add("page", "2");
        params.add("page_size", "5");
        when(repository.search(any(), eq(5), eq(5))).thenReturn(List.of(row()));
        when(repository.count(any())).thenReturn(11L);

        SpecialistManagementPage page = service.listAll(params);

        assertThat(page.page()).isEqualTo(2);
        assertThat(page.pageSize()).isEqualTo(5);
        assertThat(page.total()).isEqualTo(11);
        SpecialistManagementRow item = page.data().getFirst();
        assertThat(item.verificationStatus()).isEqualTo(SpecialistVerificationStatus.PENDING);
        assertThat(item.userStatus()).isEqualTo(UserStatus.ACTIVE);
        assertThat(item.pendingCredentialsCount()).isEqualTo(2);
    }
}