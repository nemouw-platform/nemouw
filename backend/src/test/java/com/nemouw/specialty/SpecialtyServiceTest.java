package com.nemouw.specialty;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialty.SpecialtyDtos.SpecialtyResponse;
import com.nemouw.specialty.SpecialtyDtos.SpecialtyWriteRequest;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SpecialtyServiceTest {
    private static final UUID SPECIALTY_ID = UUID.fromString("d5a81f37-4c26-4e90-b7d3-0f9e6b2c8a14");
    private static final SpecialtyWriteRequest PHYSIO =
            new SpecialtyWriteRequest("Physio", " Physiotherapy ", "Physiotherapist", " ", null, null, null);

    private final SpecialtyRepository specialties = mock(SpecialtyRepository.class);
    private final SpecialtyService service = new SpecialtyService(specialties);

    private static Specialty physio() {
        Specialty specialty = Specialty.create();
        specialty.setCode("physio");
        specialty.setName("Physiotherapy");
        specialty.setLabel("Physiotherapist");
        return specialty;
    }

    @Test
    void shouldCreateSpecialtyWithNormalizedCode() {
        when(specialties.saveAndFlush(any())).thenAnswer(call -> call.getArgument(0));

        SpecialtyResponse created = service.create(PHYSIO);

        assertThat(created).isEqualTo(
                new SpecialtyResponse(null, "physio", "Physiotherapy", "Physiotherapist", null, null, null, true));
    }

    @Test
    void shouldReportEveryMissingRequiredField() {
        var empty = new SpecialtyWriteRequest(null, null, null, null, null, null, null);

        assertThatThrownBy(() -> service.create(empty)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactlyInAnyOrder("code", "name", "label"));
    }

    @Test
    void shouldRejectTakenCode() {
        when(specialties.existsByCode("physio")).thenReturn(true);

        assertApiError(() -> service.create(PHYSIO), ErrorCode.SPECIALTY_CODE_TAKEN);

        verify(specialties, never()).saveAndFlush(any());
    }

    @Test
    void shouldAnswerCodeTakenWhenTwoCreatesRace() {
        when(specialties.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("code"));

        assertApiError(() -> service.create(PHYSIO), ErrorCode.SPECIALTY_CODE_TAKEN);
    }

    @Test
    void shouldChangeOnlySentFields() {
        when(specialties.findById(SPECIALTY_ID)).thenReturn(Optional.of(physio()));
        var request = new SpecialtyWriteRequest(null, null, null, null, null, null, false);

        SpecialtyResponse updated = service.update(SPECIALTY_ID, request);

        assertThat(updated).isEqualTo(
                new SpecialtyResponse(null, "physio", "Physiotherapy", "Physiotherapist", null, null, null, false));
    }

    @Test
    void shouldRejectCodeOfAnotherSpecialtyOnUpdate() {
        when(specialties.findById(SPECIALTY_ID)).thenReturn(Optional.of(physio()));
        when(specialties.existsByCodeAndIdNot("osteo", SPECIALTY_ID)).thenReturn(true);
        var request = new SpecialtyWriteRequest("osteo", null, null, null, null, null, null);

        assertApiError(() -> service.update(SPECIALTY_ID, request), ErrorCode.SPECIALTY_CODE_TAKEN);
    }

    @Test
    void shouldAnswerNotFoundForUnknownSpecialty() {
        when(specialties.findById(SPECIALTY_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.update(SPECIALTY_ID, PHYSIO), ErrorCode.NOT_FOUND);
    }
}
