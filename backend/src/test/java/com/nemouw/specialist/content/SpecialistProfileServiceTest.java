package com.nemouw.specialist.content;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.content.SpecialistProfileDtos.SpecialistProfileResponse;
import com.nemouw.specialist.content.SpecialistProfileDtos.SpecialistProfileWriteRequest;
import com.nemouw.specialist.profile.SpecialistLookup;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

class SpecialistProfileServiceTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");

    private final SpecialistProfileRepository profiles = mock(SpecialistProfileRepository.class);
    private final SpecialistLookup specialists = mock(SpecialistLookup.class);
    private final SpecialistProfileService service = new SpecialistProfileService(profiles, specialists);

    @BeforeEach
    void callerIsSpecialist() {
        when(specialists.requireIdOf(USER_ID)).thenReturn(SPECIALIST_ID);
    }

    @Test
    void shouldSaveTrimmedContentAndClearBlankFields() {
        OffsetDateTime time = OffsetDateTime.parse("2026-02-01T08:00:00Z");
        SpecialistProfileRow saved = new SpecialistProfileRow(SPECIALIST_ID, "ar", "Physio", null, null, time, time);
        when(profiles.upsert(SPECIALIST_ID, "ar", "Physio", null, null)).thenReturn(saved);

        SpecialistProfileResponse response =
                service.put(USER_ID, "ar", new SpecialistProfileWriteRequest(" Physio ", "  ", null));

        assertThat(response).isEqualTo(SpecialistProfileResponse.from(saved));
    }

    @Test
    void shouldReportEveryFieldOverMaximumLength() {
        var request = new SpecialistProfileWriteRequest("a".repeat(101), "a".repeat(151), "a".repeat(2001));

        assertThatThrownBy(() -> service.put(USER_ID, "en", request)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactlyInAnyOrder("title", "headline", "bio"));

        verifyNoInteractions(profiles);
    }

    @Test
    void shouldRejectUnsupportedLocale() {
        assertThatThrownBy(() -> service.get(USER_ID, "de")).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactly("locale"));
    }

    @Test
    void shouldAnswerNotFoundForLocaleWithoutContent() {
        when(profiles.find(SPECIALIST_ID, "fr")).thenReturn(Optional.empty());
        when(profiles.delete(SPECIALIST_ID, "fr")).thenReturn(false);

        assertApiError(() -> service.get(USER_ID, "fr"), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.delete(USER_ID, "fr"), ErrorCode.NOT_FOUND);
    }
}
