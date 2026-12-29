package com.nemouw.media.storage;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;
import java.util.function.Consumer;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class MediaReconcileJobTest {
    private final ObjectStorage storage = mock(ObjectStorage.class);
    private final MediaRepository media = mock(MediaRepository.class);
    private final MediaReconcileJob job = new MediaReconcileJob(storage, media);

    @Test
    void shouldDeleteOnlyObjectsWithoutMediaRow() {
        doAnswer(call -> {
            call.<Consumer<List<String>>>getArgument(1).accept(List.of("known.webp", "orphan.webp"));
            return null;
        }).when(storage).scanOlderThan(any(), any());
        when(media.existingKeys(List.of("known.webp", "orphan.webp"))).thenReturn(Set.of("known.webp"));
        when(storage.delete(any())).thenReturn(Set.of("orphan.webp"));

        job.deleteUnreferencedObjects();

        verify(storage).delete(List.of("orphan.webp"));
    }
}
