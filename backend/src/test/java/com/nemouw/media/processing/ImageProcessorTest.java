package com.nemouw.media.processing;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.RetryAfterException;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.media.MediaProperties.Limits;
import com.nemouw.media.MediaProperties.Processing;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.HttpHeaders;
import org.springframework.util.unit.DataSize;

import java.awt.image.BufferedImage;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

import static com.nemouw.media.processing.ImageFixtures.concat;
import static com.nemouw.media.processing.ImageFixtures.bytes;
import static com.nemouw.media.processing.ImageFixtures.contains;
import static com.nemouw.media.processing.ImageFixtures.decode;
import static com.nemouw.media.processing.ImageFixtures.encode;
import static com.nemouw.media.processing.ImageFixtures.jpeg;
import static com.nemouw.media.processing.ImageFixtures.jpegWithExif;
import static com.nemouw.media.processing.ImageFixtures.noiseJpeg;
import static com.nemouw.media.processing.ImageFixtures.png;
import static com.nemouw.media.processing.ImageFixtures.pngHeaderOnly;
import static com.nemouw.media.processing.ImageFixtures.randomBytes;
import static com.nemouw.media.processing.ImageFixtures.transparentPng;
import static com.nemouw.media.processing.ImageFixtures.webp;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.junit.jupiter.params.provider.Arguments.arguments;

class ImageProcessorTest {

    private static final long MAX_PIXELS = 25_000_000L;
    private static final FieldError UNREADABLE = FieldErrors.invalidFormat("file", "the file could not be read");
    private static final FieldError TOO_LARGE =
            FieldErrors.invalidFormat("file", "the image dimensions are too large");
    private static final String SECRET = "SECRET-GPS-MARKER";

    private final List<ImageProcessor> processors = new ArrayList<>();

    @AfterEach
    void shutDownProcessorsAndClearTheInterruptFlag() {
        processors.forEach(ImageProcessor::shutdown);
        Thread.interrupted();
    }

    private ImageProcessor processor() {
        return processor(2, 4, Duration.ofSeconds(30), MAX_PIXELS);
    }

    private ImageProcessor processor(long maxPixels) {
        return processor(2, 4, Duration.ofSeconds(30), maxPixels);
    }

    private ImageProcessor processor(int threads, int queue, Duration timeout, long maxPixels) {
        return track(new ImageProcessor(new Processing(threads, queue, timeout, maxPixels), pool(threads, queue)));
    }

    private ImageProcessor track(ImageProcessor processor) {
        processors.add(processor);
        return processor;
    }

    private static ThreadPoolExecutor pool(int threads, int queue) {
        return new ThreadPoolExecutor(threads, threads, 0L, TimeUnit.MILLISECONDS,
                new ArrayBlockingQueue<>(queue), new ThreadPoolExecutor.AbortPolicy());
    }

    private static Limits crop(int width, int height, int quality) {
        return new Limits(DataSize.ofMegabytes(10), width, height, true, quality);
    }

    private static Limits fit(int width, int height, int quality) {
        return new Limits(DataSize.ofMegabytes(10), width, height, false, quality);
    }

    private static BufferedImage webpOf(byte[] output) {
        assertThat(FileKind.detect(output)).contains(FileKind.WEBP);
        return decode(output);
    }

    private static void assertSize(byte[] output, int width, int height) {
        BufferedImage image = webpOf(output);
        assertThat(image.getWidth()).isEqualTo(width);
        assertThat(image.getHeight()).isEqualTo(height);
    }

    private static List<FieldError> errorsOf(ThrowingCallable call) {
        Throwable thrown = catchThrowable(call);
        assertThat(thrown).isInstanceOf(ValidationException.class);
        return ((ValidationException) thrown).fieldErrors();
    }

    private static void assertBusy(Throwable thrown) {
        assertThat(thrown).isInstanceOf(RetryAfterException.class);
        RetryAfterException busy = (RetryAfterException) thrown;
        assertThat(busy.errorCode()).isEqualTo(ErrorCode.MEDIA_BUSY);
        assertThat(busy.retryAfterSeconds()).isEqualTo(3);
        assertThat(busy.responseHeaders().getFirst(HttpHeaders.RETRY_AFTER)).isEqualTo("3");
    }

    private static void assertBusy(ThrowingCallable call) {
        assertBusy(catchThrowable(call));
    }

    static Stream<Arguments> sources() {
        return Stream.of(
                arguments("JPEG", jpeg(300, 200)),
                arguments("PNG", png(300, 200)),
                arguments("WebP", webp(300, 200)));
    }

    static Stream<Arguments> unreadableSources() {
        byte[] png = png(200, 200);
        byte[] webp = webp(200, 200);
        return Stream.of(
                arguments("an empty file", new byte[0]),
                arguments("random bytes", randomBytes(400, 7)),
                arguments("a JPEG header followed by garbage",
                        concat(bytes(0xFF, 0xD8, 0xFF, 0xE0), randomBytes(400, 7))),
                arguments("a truncated PNG", Arrays.copyOf(png, png.length * 6 / 10)),
                arguments("a truncated WebP", Arrays.copyOf(webp, webp.length / 2)),
                arguments("a PNG that claims zero width", pngHeaderOnly(0, 100)),
                arguments("a PNG that claims zero height", pngHeaderOnly(100, 0)));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("sources")
    void shouldConvertEverySupportedFormatToWebp(String format, byte[] source) {
        assertSize(processor().toWebp(source, fit(1000, 1000, 80)), 300, 200);
    }

    @ParameterizedTest
    @CsvSource({"200,100", "100,200", "20,10", "64,64"})
    void shouldCropToTargetSize(int width, int height) {
        assertSize(processor().toWebp(png(width, height), crop(64, 64, 80)), 64, 64);
    }

    @ParameterizedTest
    @CsvSource({
            "300, 150, 100, 50",
            "150, 300, 50,  100",
            "300, 300, 100, 100",
            "80,  60,  80,  60",
            "100, 100, 100, 100"
    })
    void shouldFitInsideLimitWithoutUpscaling(int width, int height, int expectedWidth, int expectedHeight) {
        assertSize(processor().toWebp(png(width, height), fit(100, 100, 80)), expectedWidth, expectedHeight);
    }

    @Test
    void shouldKeepTransparency() {
        BufferedImage image = webpOf(processor().toWebp(transparentPng(40, 40), fit(40, 40, 90)));

        int transparent = image.getRGB(5, 20);
        int opaque = image.getRGB(35, 20);
        assertThat(transparent >>> 24).isLessThanOrEqualTo(10);
        assertThat(opaque >>> 24).isGreaterThanOrEqualTo(245);
        assertThat((opaque >> 16) & 0xFF).isGreaterThan(180);
        assertThat((opaque >> 8) & 0xFF).isLessThan(80);
        assertThat(opaque & 0xFF).isLessThan(80);
    }

    @Test
    void shouldDropMetadata() {
        byte[] source = jpegWithExif(300, 100, 1, SECRET);

        byte[] output = processor().toWebp(source, fit(1000, 1000, 80));

        assertThat(contains(output, SECRET)).isFalse();
        assertThat(contains(output, "EXIF")).isFalse();
        assertThat(contains(output, "XMP ")).isFalse();
    }

    @Test
    void shouldApplyExifOrientation() {
        byte[] rotated = jpegWithExif(300, 100, 6, "x");
        byte[] upright = jpegWithExif(300, 100, 1, "x");

        assertSize(processor().toWebp(rotated, fit(1000, 1000, 80)), 100, 300);
        assertSize(processor().toWebp(upright, fit(1000, 1000, 80)), 300, 100);
    }

    @Test
    void shouldRejectImageOverPixelLimit() {
        ImageProcessor processor = processor(10_000);

        assertSize(processor.toWebp(png(100, 100), fit(1000, 1000, 80)), 100, 100);
        assertThat(errorsOf(() -> processor.toWebp(png(101, 100), fit(1000, 1000, 80))))
                .containsExactly(TOO_LARGE);
    }

    /** Scaling before cropping would turn these into bitmaps of gigabytes and stop the production server. */
    @ParameterizedTest
    @CsvSource({"100000,1", "1,100000", "4000,10"})
    void shouldCropVeryWideOrTallImage(int width, int height) {
        byte[] source = encode(new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB), "png");

        byte[] output = processor().toWebp(source, crop(512, 512, 80));

        assertSize(output, 512, 512);
    }

    @Test
    void shouldCropCenterOfImage() {
        BufferedImage source = new BufferedImage(300, 100, BufferedImage.TYPE_INT_RGB);
        for (int x = 100; x < 200; x++) for (int y = 0; y < 100; y++) source.setRGB(x, y, 0xFFFFFF);

        BufferedImage output = webpOf(processor().toWebp(encode(source, "png"), crop(50, 50, 90)));

        assertThat(output.getRGB(3, 25) & 0xFF).isGreaterThan(200);
        assertThat(output.getRGB(46, 25) & 0xFF).isGreaterThan(200);
    }

    @ParameterizedTest
    @ValueSource(ints = {1, 2, 3, 4, 5, 6, 7, 8})
    void shouldCropRotatedPhotoToTargetShape(int orientation) {
        byte[] photo = jpegWithExif(300, 100, orientation, "x");

        byte[] output = processor().toWebp(photo, crop(160, 40, 80));

        assertSize(output, 160, 40);
    }

    /** Red grows along the long side of the photo, so a centered square only holds middle reds. */
    @ParameterizedTest
    @ValueSource(ints = {1, 2, 3, 4, 5, 6, 7, 8})
    void shouldKeepCenterOfRotatedPhoto(int orientation) {
        byte[] photo = jpegWithExif(300, 100, orientation, "x");

        BufferedImage output = webpOf(processor().toWebp(photo, crop(50, 50, 90)));

        for (int[] corner : new int[][]{{1, 1}, {48, 1}, {1, 48}, {48, 48}}) {
            int red = output.getRGB(corner[0], corner[1]) >> 16 & 0xFF;
            assertThat(red).isBetween(65, 190);
        }
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("unreadableSources")
    void shouldRejectUnreadableImage(String label, byte[] source) {
        assertThat(errorsOf(() -> processor().toWebp(source, fit(100, 100, 80)))).containsExactly(UNREADABLE);
    }

    @Test
    void shouldAnswerBusyOnTimeout() {
        ImageProcessor processor = processor(1, 1, Duration.ZERO, MAX_PIXELS);
        byte[] heavy = noiseJpeg(1600, 1600);

        assertBusy(() -> processor.toWebp(heavy, fit(800, 800, 80)));
    }

    @Test
    void shouldAnswerBusyWhenQueueIsFull() throws Exception {
        ThreadPoolExecutor pool = pool(1, 1);
        ImageProcessor processor = track(
                new ImageProcessor(new Processing(1, 1, Duration.ofSeconds(5), MAX_PIXELS), pool));
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        pool.submit(() -> {
            running.countDown();
            release.await();
            return null;
        });
        assertThat(running.await(5, TimeUnit.SECONDS)).isTrue();
        pool.submit(() -> null);

        try {
            assertBusy(() -> processor.toWebp(png(10, 10), fit(10, 10, 80)));
        } finally {
            release.countDown();
        }
    }
}
