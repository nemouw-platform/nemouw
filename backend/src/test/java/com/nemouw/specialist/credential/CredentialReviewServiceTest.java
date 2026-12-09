package com.nemouw.specialist.credential;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.specialist.credential.CredentialDtos.RejectionRequest;
import org.junit.jupiter.api.Test;

import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.OTHER_USER_ID;
import static com.nemouw.support.Fixtures.assertApiError;
import static org.mockito.Mockito.*;

class CredentialReviewServiceTest {
    private static final UUID CREDENTIAL_ID = UUID.fromString("4b9e1d70-2a85-4c36-8f0d-7e5a3c9b6d12");
    private static final UUID REVIEWER_ID = OTHER_USER_ID;

    private final CredentialRepository credentials = mock(CredentialRepository.class);
    private final CredentialReviewService service =
            new CredentialReviewService(credentials, mock(CredentialDocumentLinks.class));

    private void givenCredentialOfAnAccountThatIsNotActive() {
        when(credentials.lock(CREDENTIAL_ID)).thenReturn(Optional.of(mock(CredentialRow.class)));
        when(credentials.ownerIsActive(CREDENTIAL_ID)).thenReturn(false);
    }

    @Test
    void refusesToVerifyTheCredentialOfASuspendedOrDeletedAccount() {
        givenCredentialOfAnAccountThatIsNotActive();

        assertApiError(() -> service.verify(CREDENTIAL_ID, REVIEWER_ID), ErrorCode.ACCOUNT_NOT_REVIEWABLE);
        verify(credentials, never()).markVerified(any(), any());
    }

    @Test
    void refusesToRejectTheCredentialOfASuspendedOrDeletedAccount() {
        givenCredentialOfAnAccountThatIsNotActive();

        assertApiError(() -> service.reject(CREDENTIAL_ID, REVIEWER_ID, new RejectionRequest("Blurry scan")),
                ErrorCode.ACCOUNT_NOT_REVIEWABLE);
        verify(credentials, never()).markRejected(any(), any(), any());
    }

    @Test
    void answersNotFoundForAnUnknownCredentialBeforeLookingAtTheOwner() {
        when(credentials.lock(CREDENTIAL_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.verify(CREDENTIAL_ID, REVIEWER_ID), ErrorCode.NOT_FOUND);
        verify(credentials, never()).ownerIsActive(any());
    }
}