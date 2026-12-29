package com.nemouw.media.api;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.media.MediaProperties;
import com.nemouw.media.MediaProperties.Limits;
import com.nemouw.media.MediaProperties.Processing;
import com.nemouw.media.processing.ImageProcessor;
import com.nemouw.media.storage.MediaRepository;
import com.nemouw.media.storage.MediaRow;
import com.nemouw.media.storage.ObjectStorage;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.unit.DataSize;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.matches;
import static org.mockito.Mockito.*;

class MediaStoreTest {
    private static final UUID MEDIA_ID = UUID.fromString("f13a8c52-6e07-4d9b-a2c4-5b8e7d0f3a91");
    private static final String PUBLIC_KEY = "profile-pictures/3f2b8c1e-5a47-4d6e-9b0a-7c1d2e8f4a90.webp";
    private static final String PRIVATE_KEY = "credential-documents/3f2b8c1e-5a47-4d6e-9b0a-7c1d2e8f4a90.pdf";
    private static final int MAX_BYTES = 64;
    private static final Limits LIMITS = new Limits(DataSize.ofBytes(MAX_BYTES), 512, 512, true, 80);
    private static final MediaProperties PROPS = new MediaProperties("bucket", "eu-west-1", "https://media.nemouw.com/",
            null, Duration.ofMinutes(5), LIMITS, LIMITS, LIMITS, new Processing(1, 1, Duration.ofSeconds(5), 1_000_000));

    private final ImageProcessor images = mock(ImageProcessor.class);
    private final ObjectStorage storage = mock(ObjectStorage.class);
    private final MediaRepository media = mock(MediaRepository.class);
    private final MediaStore store = new MediaStore(PROPS, images, storage, media, new PublicMediaUrls(PROPS));

    @AfterEach
    void endTransaction() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) TransactionSynchronizationManager.clear();
    }

    private static MockMultipartFile file(byte[] content) {
        return new MockMultipartFile("file", "photo.png", "image/png", content);
    }

    private static byte[] png(int length) {
        byte[] content = new byte[length];
        System.arraycopy(new byte[]{(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A}, 0, content, 0, 8);
        return content;
    }

    private static byte[] pdf() {
        return "%PDF-1.4\n1 0 obj\nendobj\n%%EOF\n".getBytes();
    }

    private void endTransactionWith(int status) {
        for (TransactionSynchronization s : TransactionSynchronizationManager.getSynchronizations()) {
            s.afterCompletion(status);
        }
    }

    @Test
    void shouldStoreImageAsWebp() {
        byte[] source = png(MAX_BYTES);
        byte[] webp = {1, 2, 3};
        when(images.toWebp(source, LIMITS)).thenReturn(webp);

        UploadedObject uploaded = store.upload(MediaKind.PROFILE_PICTURE, file(source));

        assertThat(uploaded.mimeType()).isEqualTo("image/webp");
        verify(storage).put(eq(uploaded.key()), eq("image/webp"), any(), eq(webp));
    }

    @Test
    void shouldStoreCredentialPdfPrivately() {
        store.upload(MediaKind.CREDENTIAL_DOCUMENT, file(pdf()));

        verify(storage).put(matches("credential-documents/.+\\.pdf"), eq("application/pdf"), eq("private, no-store"), any());
        verifyNoInteractions(images);
    }

    @Test
    void shouldRejectPdfAsProfilePicture() {
        assertApiError(() -> store.upload(MediaKind.PROFILE_PICTURE, file(pdf())), ErrorCode.UNSUPPORTED_FILE_TYPE);

        verifyNoInteractions(storage);
    }

    @Test
    void shouldRejectFileThatOnlyClaimsToBeAnImage() {
        assertApiError(() -> store.upload(MediaKind.PROFILE_PICTURE, file("<html></html>".getBytes())),
                ErrorCode.UNSUPPORTED_FILE_TYPE);

        verifyNoInteractions(storage);
    }

    @Test
    void shouldRejectFileOverMaximumSize() {
        assertApiError(() -> store.upload(MediaKind.PROFILE_PICTURE, file(png(MAX_BYTES + 1))), ErrorCode.FILE_TOO_LARGE);

        verifyNoInteractions(images, storage);
    }

    @Test
    void shouldRequireFile() {
        for (MockMultipartFile missing : new MockMultipartFile[]{null, file(new byte[0])}) {
            assertThatThrownBy(() -> store.upload(MediaKind.PROFILE_PICTURE, missing))
                    .isInstanceOfSatisfying(ValidationException.class,
                            e -> assertThat(e.fieldErrors()).containsExactly(FieldErrors.required("file")));
        }
    }

    @Test
    void shouldKeepObjectWhenTransactionCommits() {
        TransactionSynchronizationManager.initSynchronization();
        when(media.insert(PUBLIC_KEY, "image/webp")).thenReturn(
                new MediaRow(MEDIA_ID, PUBLIC_KEY, "image/webp", OffsetDateTime.parse("2026-02-01T08:00:00Z")));

        StoredMedia stored = store.register(new UploadedObject(MediaKind.PROFILE_PICTURE, PUBLIC_KEY, "image/webp"));
        endTransactionWith(TransactionSynchronization.STATUS_COMMITTED);

        assertThat(stored.url()).isEqualTo("https://media.nemouw.com/" + PUBLIC_KEY);
        verifyNoInteractions(storage);
    }

    @Test
    void shouldDeleteObjectWhenTransactionRollsBack() {
        TransactionSynchronizationManager.initSynchronization();
        when(media.insert(PRIVATE_KEY, "application/pdf")).thenReturn(
                new MediaRow(MEDIA_ID, PRIVATE_KEY, "application/pdf", OffsetDateTime.parse("2026-02-01T08:00:00Z")));

        StoredMedia stored = store.register(new UploadedObject(MediaKind.CREDENTIAL_DOCUMENT, PRIVATE_KEY, "application/pdf"));
        endTransactionWith(TransactionSynchronization.STATUS_ROLLED_BACK);

        assertThat(stored.url()).isNull();   // private files have no public address
        verify(storage).delete(List.of(PRIVATE_KEY));
    }

    @Test
    void shouldPresignPrivateDocument() {
        when(media.findKey(MEDIA_ID)).thenReturn(Optional.of(PRIVATE_KEY));
        when(storage.presignGet(PRIVATE_KEY, Duration.ofMinutes(5))).thenReturn("https://signed.example/doc");

        PresignedLink link = store.presign(MEDIA_ID);

        assertThat(link.url()).isEqualTo("https://signed.example/doc");
    }

    @Test
    void shouldAnswerNotFoundForUnknownMedia() {
        when(media.findKey(MEDIA_ID)).thenReturn(Optional.empty());

        assertApiError(() -> store.presign(MEDIA_ID), ErrorCode.NOT_FOUND);
    }
}
