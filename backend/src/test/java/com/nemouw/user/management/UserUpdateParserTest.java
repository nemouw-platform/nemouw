package com.nemouw.user.management;

import com.nemouw.common.exception.FieldErrors;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.country.CountryLookup;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class UserUpdateParserTest {
    private static final UUID COUNTRY_ID = UUID.fromString("5d0c7b1e-93f4-4a26-8e5d-1b7c9a3f6e42");

    private final CountryLookup countries = mock(CountryLookup.class);
    private final UserUpdateParser parser = new UserUpdateParser(countries);

    @Test
    void shouldParseEverySentField() {
        when(countries.existsById(COUNTRY_ID)).thenReturn(true);

        Map<String, Object> changes = parser.parse(Map.of("first_name", " Amira ", "last_name", "Haddad",
                "country_id", COUNTRY_ID.toString(), "preferred_language", "ar"));

        assertThat(changes).isEqualTo(Map.of("first_name", "Amira", "last_name", "Haddad",
                "country_id", COUNTRY_ID, "preferred_language", "ar"));
    }

    @Test
    void shouldLeaveAbsentFieldsAlone() {
        assertThat(parser.parse(Map.of())).isEmpty();
    }

    @Test
    void shouldClearOptionalFieldsSentAsNull() {
        Map<String, Object> body = new HashMap<>();
        body.put("country_id", null);
        body.put("preferred_language", null);

        Map<String, Object> changes = parser.parse(body);

        assertThat(changes).isEqualTo(body);
    }

    @Test
    void shouldRefuseToClearNames() {
        Map<String, Object> body = new HashMap<>();
        body.put("first_name", null);
        body.put("last_name", "  ");

        assertThatThrownBy(() -> parser.parse(body)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).containsExactlyInAnyOrder(
                        FieldErrors.required("first_name"), FieldErrors.required("last_name")));
    }

    @Test
    void shouldRejectValuesOfWrongType() {
        Map<String, Object> body = Map.of("first_name", 42, "country_id", 42, "preferred_language", 42);

        assertThatThrownBy(() -> parser.parse(body)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field")
                        .containsExactlyInAnyOrder("first_name", "country_id", "preferred_language"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"not-a-uuid", "", "5d0c7b1e-93f4-4a26-8e5d-1b7c9a3f6e42"})
    void shouldRejectMalformedOrUnknownCountry(String countryId) {
        when(countries.existsById(COUNTRY_ID)).thenReturn(false);

        assertThatThrownBy(() -> parser.parse(Map.of("country_id", countryId)))
                .isInstanceOfSatisfying(ValidationException.class,
                        e -> assertThat(e.fieldErrors()).extracting("field").containsExactly("country_id"));
    }
}
