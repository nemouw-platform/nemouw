package com.nemouw.media.processing;

import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;

import static com.nemouw.media.processing.ImageFixtures.ascii;
import static com.nemouw.media.processing.ImageFixtures.concat;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

class PdfValidatorTest {

    private static final FieldError UNREADABLE = FieldErrors.invalidFormat("file", "the file could not be read");

    private static byte[] pdf(int bodyLength, String trailer) {
        return concat(ascii("%PDF-1.7\n"), new byte[bodyLength], ascii("%%EOF"), ascii(trailer));
    }

    private static List<FieldError> errorsOf(ThrowingCallable call) {
        Throwable thrown = catchThrowable(call);
        assertThat(thrown).isInstanceOf(ValidationException.class);
        return ((ValidationException) thrown).fieldErrors();
    }

    @Test
    void shouldAcceptPdfWithEndMarker() {
        byte[] pdf = pdf(10, "\n");

        assertThat(PdfValidator.validated(pdf)).isSameAs(pdf);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "\n", "\r\n", " ", "\r\n\r\n   "})
    void shouldAcceptWhitespaceAfterEndMarker(String trailer) {
        byte[] pdf = pdf(10, trailer);

        assertThat(PdfValidator.validated(pdf)).isSameAs(pdf);
    }

    @Test
    void shouldAcceptMarkerAtStartOfWindow() {
        byte[] pdf = pdf(10, " ".repeat(1019));

        assertThat(PdfValidator.validated(pdf)).isSameAs(pdf);
    }

    @Test
    void shouldRejectMarkerOneByteBeforeWindow() {
        byte[] pdf = pdf(10, " ".repeat(1020));

        assertThat(errorsOf(() -> PdfValidator.validated(pdf))).containsExactly(UNREADABLE);
    }

    @Test
    void shouldRejectPdfWithoutEndMarker() {
        byte[] pdf = concat(ascii("%PDF-1.7\n"), new byte[3000]);

        assertThat(errorsOf(() -> PdfValidator.validated(pdf))).containsExactly(UNREADABLE);
    }

    @Test
    void shouldRejectEmptyFile() {
        assertThat(errorsOf(() -> PdfValidator.validated(new byte[0]))).containsExactly(UNREADABLE);
    }
}
