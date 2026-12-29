package com.nemouw.specialist.treatedcondition;

import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.treatedcondition.TreatedConditionDtos.TreatedConditionsWriteRequest;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class TreatedConditionServiceTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");
    private static final UUID BACK_PAIN = UUID.fromString("1c7e4b20-5f98-4d3a-b6e1-8a2d9c0f7e35");
    private static final UUID SCIATICA = UUID.fromString("7b3d9e61-0a42-4c8f-95d7-2e6f1b8c4a09");

    private final TreatedConditionRepository treated = mock(TreatedConditionRepository.class);
    private final TreatedConditionService service = new TreatedConditionService(treated);

    @Test
    void shouldIgnoreRepeatedConditions() {
        when(treated.allExist(Set.of(BACK_PAIN, SCIATICA))).thenReturn(true);
        when(treated.findIds(SPECIALIST_ID)).thenReturn(List.of(BACK_PAIN, SCIATICA));

        List<UUID> saved = service.replace(SPECIALIST_ID,
                new TreatedConditionsWriteRequest(List.of(BACK_PAIN, SCIATICA, BACK_PAIN)));

        verify(treated).replace(SPECIALIST_ID, Set.of(BACK_PAIN, SCIATICA));
        assertThat(saved).containsExactly(BACK_PAIN, SCIATICA);
    }

    @Test
    void shouldClearConditionsWithEmptyList() {
        when(treated.allExist(Set.of())).thenReturn(true);

        service.replace(SPECIALIST_ID, new TreatedConditionsWriteRequest(List.of()));

        verify(treated).replace(SPECIALIST_ID, Set.of());
    }

    @Test
    void shouldRejectMissingListAndNullEntries() {
        var missing = new TreatedConditionsWriteRequest(null);
        var withNull = new TreatedConditionsWriteRequest(Arrays.asList(BACK_PAIN, null));

        assertThatThrownBy(() -> service.replace(SPECIALIST_ID, missing)).isInstanceOf(ValidationException.class);
        assertThatThrownBy(() -> service.replace(SPECIALIST_ID, withNull)).isInstanceOf(ValidationException.class);

        verifyNoInteractions(treated);
    }

    @Test
    void shouldKeepConditionsWhenOneIsUnknown() {
        when(treated.allExist(any())).thenReturn(false);

        assertThatThrownBy(() -> service.replace(SPECIALIST_ID, new TreatedConditionsWriteRequest(List.of(BACK_PAIN))))
                .isInstanceOf(ValidationException.class);

        verify(treated, never()).replace(any(), any());
    }
}
