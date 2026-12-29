package com.nemouw.country;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.country.CountryDtos.CountryResponse;
import com.nemouw.country.CountryDtos.CountryWriteRequest;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CountryServiceTest {
    private static final UUID COUNTRY_ID = UUID.fromString("5d0c7b1e-93f4-4a26-8e5d-1b7c9a3f6e42");
    private static final CountryWriteRequest LEBANON =
            new CountryWriteRequest(" Lebanon ", "lb", "lbp", "+961", " ", null);

    private final CountryRepository countries = mock(CountryRepository.class);
    private final CountryService service = new CountryService(countries);

    private static Country lebanon() {
        Country country = Country.create();
        country.setName("Lebanon");
        country.setIsoCode("LB");
        country.setCurrencyCode("LBP");
        country.setPhoneCode("+961");
        return country;
    }

    @Test
    void shouldCreateCountryWithNormalizedCodes() {
        when(countries.saveAndFlush(any())).thenAnswer(call -> call.getArgument(0));

        CountryResponse created = service.create(LEBANON);

        assertThat(created).isEqualTo(
                new CountryResponse(null, "Lebanon", "LB", "LBP", "+961", null, true, null, null));
    }

    @Test
    void shouldReportEveryMissingRequiredField() {
        var empty = new CountryWriteRequest(null, null, null, null, null, null);

        assertThatThrownBy(() -> service.create(empty)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field")
                        .containsExactlyInAnyOrder("name", "iso_code", "currency_code", "phone_code"));
    }

    @Test
    void shouldRejectTakenIsoCode() {
        when(countries.existsByIsoCode("LB")).thenReturn(true);

        assertApiError(() -> service.create(LEBANON), ErrorCode.ISO_CODE_TAKEN);

        verify(countries, never()).saveAndFlush(any());
    }

    @Test
    void shouldAnswerIsoCodeTakenWhenTwoCreatesRace() {
        when(countries.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("iso_code"));

        assertApiError(() -> service.create(LEBANON), ErrorCode.ISO_CODE_TAKEN);
    }

    @Test
    void shouldChangeOnlySentFields() {
        when(countries.findById(COUNTRY_ID)).thenReturn(Optional.of(lebanon()));

        CountryResponse updated =
                service.update(COUNTRY_ID, new CountryWriteRequest(null, null, null, null, null, false));

        assertThat(updated).isEqualTo(
                new CountryResponse(null, "Lebanon", "LB", "LBP", "+961", null, false, null, null));
    }

    @Test
    void shouldRejectIsoCodeOfAnotherCountryOnUpdate() {
        when(countries.findById(COUNTRY_ID)).thenReturn(Optional.of(lebanon()));
        when(countries.existsByIsoCodeAndIdNot("FR", COUNTRY_ID)).thenReturn(true);
        var request = new CountryWriteRequest(null, "fr", null, null, null, null);

        assertApiError(() -> service.update(COUNTRY_ID, request), ErrorCode.ISO_CODE_TAKEN);
    }

    @Test
    void shouldRefuseToDeleteCountryInUse() {
        when(countries.findById(COUNTRY_ID)).thenReturn(Optional.of(lebanon()));
        doThrow(new DataIntegrityViolationException("fk")).when(countries).flush();

        assertApiError(() -> service.delete(COUNTRY_ID), ErrorCode.COUNTRY_IN_USE);
    }

    @Test
    void shouldAnswerNotFoundForUnknownCountry() {
        when(countries.findById(COUNTRY_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.get(COUNTRY_ID), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.update(COUNTRY_ID, LEBANON), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.delete(COUNTRY_ID), ErrorCode.NOT_FOUND);
    }
}
