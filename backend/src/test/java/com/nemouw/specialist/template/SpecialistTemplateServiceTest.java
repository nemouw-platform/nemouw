package com.nemouw.specialist.template;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.template.SpecialistTemplateDtos.SpecialistTemplateResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

class SpecialistTemplateServiceTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");

    private final SpecialistTemplateRepository templates = mock(SpecialistTemplateRepository.class);
    private final SpecialistTemplateService service = new SpecialistTemplateService(templates);

    private static SpecialistTemplateRow row(String color) {
        OffsetDateTime time = OffsetDateTime.parse("2026-02-01T08:00:00Z");
        return new SpecialistTemplateRow(SPECIALIST_ID, color, time, time);
    }

    @Test
    void shouldNormalizeColor() {
        when(templates.upsert(SPECIALIST_ID, true, "#1a73e8")).thenReturn(row("#1a73e8"));

        SpecialistTemplateResponse template = service.update(SPECIALIST_ID, Map.of("primary_color", " #1A73E8 "));

        assertThat(template.primaryColor()).isEqualTo("#1a73e8");
    }

    @Test
    void shouldClearColorSentAsNull() {
        when(templates.upsert(SPECIALIST_ID, true, null)).thenReturn(row(null));

        SpecialistTemplateResponse template =
                service.update(SPECIALIST_ID, Collections.singletonMap("primary_color", null));

        assertThat(template.primaryColor()).isNull();
    }

    @Test
    void shouldKeepColorThatWasNotSent() {
        when(templates.upsert(SPECIALIST_ID, false, null)).thenReturn(row("#1a73e8"));

        SpecialistTemplateResponse template = service.update(SPECIALIST_ID, Map.of());

        assertThat(template.primaryColor()).isEqualTo("#1a73e8");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "blue", "1a73e8", "#1a73e", "#1a73e88", "#1a73eg"})
    void shouldRejectInvalidColor(String color) {
        assertThatThrownBy(() -> service.update(SPECIALIST_ID, Map.of("primary_color", color)))
                .isInstanceOf(ValidationException.class);

        verifyNoInteractions(templates);
    }

    @Test
    void shouldAnswerNotFoundWithoutTemplate() {
        when(templates.find(SPECIALIST_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.get(SPECIALIST_ID), ErrorCode.NOT_FOUND);
    }
}
