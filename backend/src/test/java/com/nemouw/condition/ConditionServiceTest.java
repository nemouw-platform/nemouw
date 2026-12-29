package com.nemouw.condition;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.condition.ConditionDtos.ConditionResponse;
import com.nemouw.condition.ConditionDtos.ConditionWriteRequest;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ConditionServiceTest {
    private static final UUID CONDITION_ID = UUID.fromString("1c7e4b20-5f98-4d3a-b6e1-8a2d9c0f7e35");
    private static final ConditionWriteRequest BACK_PAIN =
            new ConditionWriteRequest("Back_Pain", " Back pain ", "Back pain", " ", null, null, null);

    private final ConditionRepository conditions = mock(ConditionRepository.class);
    private final ConditionService service = new ConditionService(conditions);

    private static Condition backPain() {
        Condition condition = Condition.create();
        condition.setCode("back_pain");
        condition.setName("Back pain");
        condition.setLabel("Back pain");
        condition.setLabelFr("Mal de dos");
        return condition;
    }

    @Test
    void shouldCreateConditionWithNormalizedCode() {
        when(conditions.saveAndFlush(any())).thenAnswer(call -> call.getArgument(0));

        ConditionResponse created = service.create(BACK_PAIN);

        assertThat(created).isEqualTo(
                new ConditionResponse(null, "back_pain", "Back pain", "Back pain", null, null, null, true));
    }

    @Test
    void shouldReportEveryMissingRequiredField() {
        var empty = new ConditionWriteRequest(null, null, null, null, null, null, null);

        assertThatThrownBy(() -> service.create(empty)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactlyInAnyOrder("code", "name", "label"));
    }

    @Test
    void shouldRejectTakenCode() {
        when(conditions.existsByCode("back_pain")).thenReturn(true);

        assertApiError(() -> service.create(BACK_PAIN), ErrorCode.CONDITION_CODE_TAKEN);

        verify(conditions, never()).saveAndFlush(any());
    }

    @Test
    void shouldAnswerCodeTakenWhenTwoCreatesRace() {
        when(conditions.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("code"));

        assertApiError(() -> service.create(BACK_PAIN), ErrorCode.CONDITION_CODE_TAKEN);
    }

    @Test
    void shouldChangeOnlySentFieldsAndClearBlankOnes() {
        when(conditions.findById(CONDITION_ID)).thenReturn(Optional.of(backPain()));
        var request = new ConditionWriteRequest(null, null, "Lower back pain", "", null, null, null);

        ConditionResponse updated = service.update(CONDITION_ID, request);

        assertThat(updated).isEqualTo(
                new ConditionResponse(null, "back_pain", "Back pain", "Lower back pain", null, null, null, true));
    }

    @Test
    void shouldRejectCodeOfAnotherConditionOnUpdate() {
        when(conditions.findById(CONDITION_ID)).thenReturn(Optional.of(backPain()));
        when(conditions.existsByCodeAndIdNot("sciatica", CONDITION_ID)).thenReturn(true);
        var request = new ConditionWriteRequest("sciatica", null, null, null, null, null, null);

        assertApiError(() -> service.update(CONDITION_ID, request), ErrorCode.CONDITION_CODE_TAKEN);
    }

    @Test
    void shouldRefuseToDeleteConditionInUse() {
        when(conditions.findById(CONDITION_ID)).thenReturn(Optional.of(backPain()));
        doThrow(new DataIntegrityViolationException("fk")).when(conditions).flush();

        assertApiError(() -> service.delete(CONDITION_ID), ErrorCode.CONDITION_IN_USE);
    }

    @Test
    void shouldAnswerNotFoundForUnknownCondition() {
        when(conditions.findById(CONDITION_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.update(CONDITION_ID, BACK_PAIN), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.delete(CONDITION_ID), ErrorCode.NOT_FOUND);
    }

    @Test
    void shouldRejectNullCharacterInSearch() {
        assertThatThrownBy(() -> service.list(null, "back\0pain")).isInstanceOf(ValidationException.class);

        verifyNoInteractions(conditions);
    }
}
