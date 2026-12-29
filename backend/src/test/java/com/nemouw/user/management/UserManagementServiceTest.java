package com.nemouw.user.management;

import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.country.CountryLookup;
import com.nemouw.user.api.AccountService;
import com.nemouw.user.management.ManagedUserRepository.Filter;
import com.nemouw.user.management.ManagementDtos.UserDetail;
import com.nemouw.user.management.ManagementDtos.UserPage;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.util.LinkedMultiValueMap;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static com.nemouw.support.Fixtures.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class UserManagementServiceTest {
    private final ManagedUserRepository users = mock(ManagedUserRepository.class);
    private final AccountService accounts = mock(AccountService.class);
    private final UserManagementService service =
            new UserManagementService(users, accounts, new UserUpdateParser(mock(CountryLookup.class)));

    private static ManagedUserRow row(String role, String status) {
        return new ManagedUserRow(USER_ID, "Amira", "Haddad", EMAIL, role, status, null, "en",
                OffsetDateTime.parse("2026-01-10T08:00:00Z"), null, null);
    }

    @Test
    void shouldReturnRequestedPageWithTotal() {
        Filter filter = new Filter(null, UserStatus.ACTIVE, null);
        when(users.search(filter, 10, 20)).thenReturn(List.of(row("specialist", "active")));
        when(users.count(filter)).thenReturn(21L);
        var params = new LinkedMultiValueMap<>(Map.of("user_status", List.of("active"),
                "page", List.of("3"), "page_size", List.of("10")));

        UserPage page = service.list(params);

        assertThat(page).isEqualTo(
                new UserPage(List.of(UserDetail.from(row("specialist", "active"))), 3, 10, 21));
    }

    @Test
    void shouldSaveOnlySentFields() {
        when(users.lockById(USER_ID)).thenReturn(Optional.of(row("specialist", "active")));
        when(users.findById(USER_ID)).thenReturn(Optional.of(row("specialist", "active")));

        service.update(USER_ID, Map.of("first_name", " Amira "));

        verify(users).update(USER_ID, Map.of("first_name", "Amira"));
    }

    @Test
    void shouldSaveNothingWhenUpdateIsInvalid() {
        when(users.lockById(USER_ID)).thenReturn(Optional.of(row("specialist", "active")));

        assertThatThrownBy(() -> service.update(USER_ID, Map.of("first_name", " ")))
                .isInstanceOf(ValidationException.class);

        verify(users, never()).update(any(), any());
    }

    @Test
    void shouldAnswerNotFoundForUnknownUser() {
        when(users.lockById(USER_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.get(USER_ID), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.update(USER_ID, Map.of()), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.suspend(USER_ID), ErrorCode.NOT_FOUND);
    }

    @Test
    void shouldSuspendActiveUser() {
        when(users.lockById(USER_ID)).thenReturn(Optional.of(row("specialist", "active")));
        when(users.findById(USER_ID)).thenReturn(Optional.of(row("specialist", "suspended")));

        UserDetail user = service.suspend(USER_ID);

        verify(accounts).suspend(USER_ID);
        assertThat(user.userStatus()).isEqualTo(UserStatus.SUSPENDED);
    }

    @ParameterizedTest
    @CsvSource({"admin, active", "specialist, deleted", "specialist, pending"})
    void shouldRefuseToSuspendProtectedAccounts(String role, String status) {
        when(users.lockById(USER_ID)).thenReturn(Optional.of(row(role, status)));

        assertApiError(() -> service.suspend(USER_ID), ErrorCode.INVALID_TARGET);

        verifyNoInteractions(accounts);
    }

    @Test
    void shouldUnsuspendUser() {
        when(users.lockById(USER_ID)).thenReturn(Optional.of(row("specialist", "suspended")));
        when(users.findById(USER_ID)).thenReturn(Optional.of(row("specialist", "active")));

        UserDetail user = service.unsuspend(USER_ID);

        verify(accounts).unsuspend(USER_ID);
        assertThat(user.userStatus()).isEqualTo(UserStatus.ACTIVE);
    }

    @ParameterizedTest
    @CsvSource({"admin, suspended", "specialist, deleted"})
    void shouldRefuseToUnsuspendProtectedAccounts(String role, String status) {
        when(users.lockById(USER_ID)).thenReturn(Optional.of(row(role, status)));

        assertApiError(() -> service.unsuspend(USER_ID), ErrorCode.INVALID_TARGET);

        verifyNoInteractions(accounts);
    }
}
