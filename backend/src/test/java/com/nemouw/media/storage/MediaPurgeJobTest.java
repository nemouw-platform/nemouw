package com.nemouw.media.storage;

import com.nemouw.media.storage.MediaPurgeQueue.Entry;
import com.nemouw.support.Fixtures.RecordingTransactions;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;
import java.util.stream.LongStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

class MediaPurgeJobTest {
    private final MediaPurgeQueue queue = mock(MediaPurgeQueue.class);
    private final ObjectStorage storage = mock(ObjectStorage.class);
    private final RecordingTransactions tx = new RecordingTransactions();
    private final MediaPurgeJob job = new MediaPurgeJob(queue, storage, tx.template());

    @Test
    void shouldRemoveOnlyDeletedObjectsFromQueue() {
        when(queue.claim(anyInt())).thenReturn(List.of(new Entry(1, "a.webp"), new Entry(2, "b.webp")));
        when(storage.delete(List.of("a.webp", "b.webp"))).thenReturn(Set.of("a.webp"));

        job.drainQueue();

        verify(queue).remove(List.of(1L));
    }

    @Test
    void shouldContinueWhileBatchesAreFull() {
        List<Entry> full = LongStream.range(0, 100).mapToObj(i -> new Entry(i, i + ".webp")).toList();
        List<Entry> rest = List.of(new Entry(100, "100.webp"));
        when(queue.claim(100)).thenReturn(full, rest);
        when(storage.delete(any())).thenAnswer(call -> Set.copyOf(call.<List<String>>getArgument(0)));

        job.drainQueue();

        verify(queue).remove(List.of(100L));
        assertThat(tx.commits()).isEqualTo(2);
    }

    @Test
    void shouldKeepQueueWhenStorageFails() {
        when(queue.claim(anyInt())).thenReturn(List.of(new Entry(1, "a.webp")));
        when(storage.delete(any())).thenThrow(new IllegalStateException("S3 is down"));

        assertThatThrownBy(job::drainQueue).hasMessage("S3 is down");

        verify(queue, never()).remove(any());
        assertThat(tx.rollbacks()).isEqualTo(1);
    }
}
