package com.nemouw.media.processing;

import com.nemouw.common.exception.ApiException;
import com.nemouw.common.exception.Errors;
import com.nemouw.media.MediaProperties;
import com.nemouw.media.MediaProperties.Limits;
import jakarta.annotation.PreDestroy;
import net.coobird.thumbnailator.Thumbnails;
import net.coobird.thumbnailator.geometry.Positions;
import net.coobird.thumbnailator.util.exif.ExifUtils;
import net.coobird.thumbnailator.util.exif.Orientation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.Duration;
import java.util.Iterator;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Future;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Re-encodes images to WebP on a dedicated bounded pool.
 */
@Component
public class ImageProcessor {
    private static final int RETRY_AFTER_SECONDS = 3;

    private record Size(int width, int height) {
    }

    private final ThreadPoolExecutor pool;
    private final Duration timeout;
    private final long maxPixels;
    private final WebpEncoder encoder = new WebpEncoder();

    @Autowired
    ImageProcessor(MediaProperties props) {
        this(props.processing(), newPool(props.processing()));
    }

    ImageProcessor(MediaProperties.Processing processing, ThreadPoolExecutor pool) {
        this.timeout = processing.timeout();
        this.maxPixels = processing.maxPixels();
        this.pool = pool;
    }

    private static ThreadPoolExecutor newPool(MediaProperties.Processing p) {
        return new ThreadPoolExecutor(p.threads(), p.threads(), 0L, TimeUnit.MILLISECONDS,
                new ArrayBlockingQueue<>(p.queueCapacity()), namedThreads(), new ThreadPoolExecutor.AbortPolicy());
    }

    public byte[] toWebp(byte[] source, Limits limits) {
        Future<byte[]> job;
        try {
            job = pool.submit(() -> render(source, limits));
        } catch (RejectedExecutionException e) {
            throw Errors.mediaBusy(RETRY_AFTER_SECONDS);
        }
        try {
            return job.get(timeout.toMillis(), TimeUnit.MILLISECONDS);
        } catch (TimeoutException e) {
            job.cancel(true);
            throw Errors.mediaBusy(RETRY_AFTER_SECONDS);
        } catch (InterruptedException e) {
            job.cancel(true);
            Thread.currentThread().interrupt();
            throw Errors.mediaBusy(RETRY_AFTER_SECONDS);
        } catch (ExecutionException e) {
            Throwable cause = e.getCause();
            if (cause instanceof ApiException api) throw api;
            if (cause instanceof IOException) throw unreadable();
            throw new IllegalStateException("Image processing failed", cause);
        }
    }

    @PreDestroy
    void shutdown() {
        pool.shutdownNow();
    }

    private byte[] render(byte[] source, Limits limits) throws IOException {
        Size size = sizeOf(source);
        if ((long) size.width() * size.height() > maxPixels) {
            throw Errors.invalidField("file", "the image dimensions are too large");
        }
        return encoder.encode(resized(source, size, limits), limits.quality() / 100f);
    }

    /** Reads the header only, before any pixel is decoded. The size is the one the viewer sees, after EXIF rotation. */
    private static Size sizeOf(byte[] source) throws IOException {
        try (ImageInputStream in = ImageIO.createImageInputStream(new ByteArrayInputStream(source))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(in);
            if (!readers.hasNext()) throw new IOException("No image reader");
            ImageReader reader = readers.next();
            try {
                reader.setInput(in);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                return isRotated(reader) ? new Size(height, width) : new Size(width, height);
            } finally {
                reader.dispose();
            }
        }
    }

    /** True when the EXIF orientation turns the image by 90 or 270 degrees. Only JPEG orientation is honored. */
    private static boolean isRotated(ImageReader reader) throws IOException {
        if (!"JPEG".equalsIgnoreCase(reader.getFormatName())) return false;
        Orientation orientation;
        try {
            orientation = ExifUtils.getExifOrientation(reader, 0);
        } catch (IOException | RuntimeException e) {
            return false;   // unreadable metadata: the image is treated as upright
        }
        return orientation == Orientation.LEFT_TOP || orientation == Orientation.RIGHT_TOP
                || orientation == Orientation.RIGHT_BOTTOM || orientation == Orientation.LEFT_BOTTOM;
    }

    /** Applies EXIF orientation, then crops to fill or fits inside the target without upscaling. */
    private static BufferedImage resized(byte[] source, Size size, Limits limits) throws IOException {
        var builder = Thumbnails.of(new ByteArrayInputStream(source)).imageType(BufferedImage.TYPE_INT_ARGB);
        if (limits.crop()) {
            // Cut to the target shape before scaling. Scaling first would enlarge a very wide or very tall image
            // to a huge bitmap and exhaust the heap.
            Size region = largestRegion(size, limits);
            // Coordinates instead of Positions.CENTER, which Thumbnailator misplaces for rotated photos
            builder.sourceRegion((size.width() - region.width()) / 2, (size.height() - region.height()) / 2,
                            region.width(), region.height())
                    .size(limits.width(), limits.height()).crop(Positions.CENTER);
        } else if (size.width() > limits.width() || size.height() > limits.height()) {
            builder.size(limits.width(), limits.height());
        } else {
            builder.scale(1.0);
        }
        return builder.asBufferedImage();
    }

    /** The largest part of the image that has the target's aspect ratio, at least one pixel each way. */
    private static Size largestRegion(Size size, Limits limits) {
        double scale = Math.min((double) size.width() / limits.width(), (double) size.height() / limits.height());
        int width = (int) Math.round(limits.width() * scale);
        int height = (int) Math.round(limits.height() * scale);
        return new Size(Math.clamp(width, 1, size.width()), Math.clamp(height, 1, size.height()));
    }

    private static ApiException unreadable() {
        return Errors.invalidField("file", "the file could not be read");
    }

    private static ThreadFactory namedThreads() {
        AtomicInteger count = new AtomicInteger();
        return task -> {
            Thread thread = new Thread(task, "media-image-" + count.incrementAndGet());
            thread.setDaemon(true);
            return thread;
        };
    }
}