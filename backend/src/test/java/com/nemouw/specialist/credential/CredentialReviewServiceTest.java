package com.nemouw.specialist.credential;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.credential.CredentialDtos.CredentialResponse;
import com.nemouw.specialist.credential.CredentialDtos.RejectionRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.OTHER_USER_ID;
import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CredentialReviewServiceTest {
    private static final UUID CREDENTIAL_ID = UUID.fromString("4b9e1d70-2a85-4c36-8f0d-7e5a3c9b6d12");
    private static final UUID SYNDICATE_ID = UUID.fromString("9c2f6a18-35de-4b07-91a4-6d8e0f3b7c25");
    private static final UUID REVIEWER_ID = OTHER_USER_ID;

    private final CredentialRepository credentials = mock(CredentialRepository.class);
    private final CredentialReviewService service =
            new CredentialReviewService(credentials, mock(CredentialDocumentLinks.class));

    private void givenCredentialOfAnAccountThatIsNotActive() {
        when(credentials.lock(CREDENTIAL_ID)).thenReturn(Optional.of(mock(CredentialRow.class)));
        when(credentials.ownerIsActive(CREDENTIAL_ID)).thenReturn(false);
    }

    private static CredentialRow row(String status) {
        OffsetDateTime created = OffsetDateTime.parse("2026-02-01T08:00:00Z");
        return new CredentialRow(CREDENTIAL_ID, USER_ID, "degree", "BSc Physiotherapy", "Lebanese University",
                null, null, null, null, null, null, status, REVIEWER_ID, created, null, created, created);
    }

    @Test
    void shouldVerifyCredential() {
        when(credentials.lock(CREDENTIAL_ID)).thenReturn(Optional.of(row("pending")));
        when(credentials.ownerIsActive(CREDENTIAL_ID)).thenReturn(true);
        when(credentials.find(CREDENTIAL_ID)).thenReturn(Optional.of(row("verified")));

        CredentialResponse response = service.verify(CREDENTIAL_ID, REVIEWER_ID);

        verify(credentials).markVerified(CREDENTIAL_ID, REVIEWER_ID);
        assertThat(response.verificationStatus()).isEqualTo(CredentialVerificationStatus.VERIFIED);
    }

    @Test
    void shouldRejectCredentialWithTrimmedReason() {
        when(credentials.lock(CREDENTIAL_ID)).thenReturn(Optional.of(row("pending")));
        when(credentials.ownerIsActive(CREDENTIAL_ID)).thenReturn(true);
        when(credentials.find(CREDENTIAL_ID)).thenReturn(Optional.of(row("rejected")));

        CredentialResponse response = service.reject(CREDENTIAL_ID, REVIEWER_ID, new RejectionRequest(" Blurry scan "));

        verify(credentials).markRejected(CREDENTIAL_ID, REVIEWER_ID, "Blurry scan");
        assertThat(response.verificationStatus()).isEqualTo(CredentialVerificationStatus.REJECTED);
    }

    @Test
    void shouldRequireRejectionReason() {
        assertThatThrownBy(() -> service.reject(CREDENTIAL_ID, REVIEWER_ID, new RejectionRequest("  ")))
                .isInstanceOf(ValidationException.class);

        verifyNoInteractions(credentials);
    }

    @Test
    void shouldRefuseToVerifyForBlockedAccount() {
        givenCredentialOfAnAccountThatIsNotActive();

        assertApiError(() -> service.verify(CREDENTIAL_ID, REVIEWER_ID), ErrorCode.ACCOUNT_NOT_REVIEWABLE);
        verify(credentials, never()).markVerified(any(), any());
    }

    @Test
    void shouldRefuseToRejectForBlockedAccount() {
        givenCredentialOfAnAccountThatIsNotActive();

        assertApiError(() -> service.reject(CREDENTIAL_ID, REVIEWER_ID, new RejectionRequest("Blurry scan")),
                ErrorCode.ACCOUNT_NOT_REVIEWABLE);
        verify(credentials, never()).markRejected(any(), any(), any());
    }

    @Test
    void shouldAnswerNotFoundForUnknownCredential() {
        when(credentials.lock(CREDENTIAL_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.verify(CREDENTIAL_ID, REVIEWER_ID), ErrorCode.NOT_FOUND);
        verify(credentials, never()).ownerIsActive(any());
    }

    @Test
    void shouldListEveryStatusWithoutFilter() {
        when(credentials.findBySyndicate(SYNDICATE_ID, null)).thenReturn(List.of());

        assertThat(service.queue(SYNDICATE_ID, null)).isEmpty();
        verify(credentials).findBySyndicate(SYNDICATE_ID, null);
    }

    @ParameterizedTest
    @EnumSource(CredentialVerificationStatus.class)
    void shouldFilterQueueByStatus(CredentialVerificationStatus status) {
        when(credentials.findBySyndicate(SYNDICATE_ID, status)).thenReturn(List.of());

        service.queue(SYNDICATE_ID, " " + status.code() + " ");

        verify(credentials).findBySyndicate(SYNDICATE_ID, status);
    }

    @Test
    void shouldRejectUnknownQueueStatus() {
        assertThatThrownBy(() -> service.queue(SYNDICATE_ID, "approved")).isInstanceOf(ValidationException.class);
        verifyNoInteractions(credentials);
    }
}
