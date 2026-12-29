package com.nemouw.specialist.credential;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.Errors;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.media.api.MediaKind;
import com.nemouw.media.api.MediaStore;
import com.nemouw.media.api.StoredMedia;
import com.nemouw.media.api.UploadedObject;
import com.nemouw.specialist.credential.CredentialDtos.CredentialResponse;
import com.nemouw.specialist.credential.CredentialDtos.CredentialWriteRequest;
import com.nemouw.support.Fixtures.RecordingTransactions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockMultipartFile;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.NOW;
import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CredentialServiceTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");
    private static final UUID CREDENTIAL_ID = UUID.fromString("4b9e1d70-2a85-4c36-8f0d-7e5a3c9b6d12");
    private static final UUID MEDIA_ID = UUID.fromString("f13a8c52-6e07-4d9b-a2c4-5b8e7d0f3a91");
    private static final CredentialWriteRequest REQUEST =
            new CredentialWriteRequest("degree", " BSc Physiotherapy ", "Lebanese University", null, null, null);
    private static final CredentialFields FIELDS =
            new CredentialFields(CredentialType.DEGREE, "BSc Physiotherapy", "Lebanese University", null, null, null);
    private static final MockMultipartFile DOCUMENT =
            new MockMultipartFile("document", "degree.pdf", "application/pdf", new byte[]{1});
    private static final UploadedObject UPLOADED =
            new UploadedObject(MediaKind.CREDENTIAL_DOCUMENT, "credential-documents/new.pdf", "application/pdf");

    private final CredentialRepository credentials = mock(CredentialRepository.class);
    private final MediaStore media = mock(MediaStore.class);
    private final RecordingTransactions tx = new RecordingTransactions();
    private final CredentialService service =
            new CredentialService(credentials, new CredentialDocumentLinks(media), media, tx.template());

    private static CredentialRow row(String status) {
        OffsetDateTime created = OffsetDateTime.parse("2026-02-01T08:00:00Z");
        return new CredentialRow(CREDENTIAL_ID, SPECIALIST_ID, "degree", "BSc Physiotherapy", "Lebanese University",
                null, null, null, MEDIA_ID, "application/pdf", created, status, null, null, null, created, created);
    }

    @Test
    void shouldSubmitCredentialWithItsDocument() {
        when(media.upload(MediaKind.CREDENTIAL_DOCUMENT, DOCUMENT)).thenReturn(UPLOADED);
        when(media.register(UPLOADED)).thenReturn(new StoredMedia(MEDIA_ID, null, "application/pdf", NOW));
        when(credentials.insert(SPECIALIST_ID, FIELDS, MEDIA_ID)).thenReturn(CREDENTIAL_ID);
        when(credentials.findOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("pending")));

        CredentialResponse credential = service.submit(SPECIALIST_ID, REQUEST, DOCUMENT);

        assertThat(credential).isEqualTo(CredentialResponse.from(row("pending")));
        assertThat(tx.commits()).isEqualTo(1);
    }

    @Test
    void shouldNotUploadDocumentOfInvalidCredential() {
        CredentialWriteRequest invalid = new CredentialWriteRequest("degree", " ", "Lebanese University", null, null, null);

        assertThatThrownBy(() -> service.submit(SPECIALIST_ID, invalid, DOCUMENT)).isInstanceOf(ValidationException.class);

        verifyNoInteractions(media, credentials);
    }

    @Test
    void shouldCreateNoCredentialWhenUploadFails() {
        when(media.upload(any(), any())).thenThrow(Errors.unsupportedFileType());

        assertApiError(() -> service.submit(SPECIALIST_ID, REQUEST, DOCUMENT), ErrorCode.UNSUPPORTED_FILE_TYPE);

        verifyNoInteractions(credentials);
    }

    @ParameterizedTest
    @ValueSource(strings = {"pending", "rejected"})
    void shouldUpdateUnverifiedCredential(String status) {
        when(credentials.lockOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row(status)));
        when(credentials.findOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("pending")));

        service.update(SPECIALIST_ID, CREDENTIAL_ID, REQUEST);

        verify(credentials).update(CREDENTIAL_ID, FIELDS);
    }

    @Test
    void shouldLockVerifiedCredentialAgainstChanges() {
        when(credentials.lockOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("verified")));
        when(credentials.findOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("verified")));

        assertApiError(() -> service.update(SPECIALIST_ID, CREDENTIAL_ID, REQUEST), ErrorCode.CREDENTIAL_VERIFIED);
        assertApiError(() -> service.replaceDocument(SPECIALIST_ID, CREDENTIAL_ID, DOCUMENT), ErrorCode.CREDENTIAL_VERIFIED);

        verify(credentials, never()).update(any(), any());
        verifyNoInteractions(media);
    }

    @Test
    void shouldReplaceDocument() {
        when(credentials.findOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("pending")));
        when(credentials.lockOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("pending")));
        when(media.upload(MediaKind.CREDENTIAL_DOCUMENT, DOCUMENT)).thenReturn(UPLOADED);
        when(media.register(UPLOADED)).thenReturn(new StoredMedia(MEDIA_ID, null, "application/pdf", NOW));

        service.replaceDocument(SPECIALIST_ID, CREDENTIAL_ID, DOCUMENT);

        verify(credentials).replaceDocument(CREDENTIAL_ID, MEDIA_ID);
    }

    @Test
    void shouldKeepDocumentWhenCredentialIsVerifiedDuringUpload() {
        when(credentials.findOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("pending")));
        when(media.upload(any(), any())).thenReturn(UPLOADED);
        when(credentials.lockOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("verified")));

        assertApiError(() -> service.replaceDocument(SPECIALIST_ID, CREDENTIAL_ID, DOCUMENT), ErrorCode.CREDENTIAL_VERIFIED);

        verify(credentials, never()).replaceDocument(any(), any());
        assertThat(tx.rollbacks()).isEqualTo(1);
    }

    @Test
    void shouldWithdrawVerifiedCredential() {
        when(credentials.lockOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.of(row("verified")));

        service.withdraw(SPECIALIST_ID, CREDENTIAL_ID);

        verify(credentials).delete(CREDENTIAL_ID);
    }

    @Test
    void shouldHideCredentialsOfOtherSpecialists() {
        when(credentials.findOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.empty());
        when(credentials.lockOwned(CREDENTIAL_ID, SPECIALIST_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.get(SPECIALIST_ID, CREDENTIAL_ID), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.documentLink(SPECIALIST_ID, CREDENTIAL_ID), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.withdraw(SPECIALIST_ID, CREDENTIAL_ID), ErrorCode.NOT_FOUND);

        verify(credentials, never()).delete(any());
        verifyNoInteractions(media);
    }
}
