package com.nemouw.specialist.location;

import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.location.SpecialistLocationDtos.SpecialistLocationResponse;
import com.nemouw.specialist.location.SpecialistLocationDtos.SpecialistLocationWriteRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.Mockito.*;

class SpecialistLocationServiceTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");
    private static final UUID LOCATION_ID = UUID.fromString("a84f2c17-3b60-4e9d-8c5a-6f1d7b2e9043");
    private static final UUID COUNTRY_ID = UUID.fromString("5d0c7b1e-93f4-4a26-8e5d-1b7c9a3f6e42");
    private static final LocationFields BEIRUT = new LocationFields(COUNTRY_ID, null, null, null, "Beirut", null, null, null);

    private final SpecialistLocationRepository locations = mock(SpecialistLocationRepository.class);
    private final SpecialistLocationService service = new SpecialistLocationService(locations);

    private static SpecialistLocationWriteRequest beirut(Boolean primary) {
        return new SpecialistLocationWriteRequest(COUNTRY_ID, " ", null, null, " Beirut ", null, null, null, primary);
    }

    private static SpecialistLocationWriteRequest at(String latitude, String longitude) {
        return new SpecialistLocationWriteRequest(COUNTRY_ID, null, null, null, "Beirut",
                new BigDecimal(latitude), new BigDecimal(longitude), null, null);
    }

    private static SpecialistLocationRow row(boolean primary) {
        return new SpecialistLocationRow(LOCATION_ID, COUNTRY_ID, null, null, null, "Beirut", null, null, null, primary);
    }

    @Test
    void shouldMakeFirstLocationPrimaryEvenWhenNotAsked() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.count(SPECIALIST_ID)).thenReturn(0);
        when(locations.insert(SPECIALIST_ID, BEIRUT, true)).thenReturn(row(true));

        SpecialistLocationResponse added = service.add(SPECIALIST_ID, beirut(false));

        assertThat(added.primary()).isTrue();
    }

    @Test
    void shouldKeepPrimaryLocationWhenAnotherIsAdded() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.count(SPECIALIST_ID)).thenReturn(1);
        when(locations.insert(SPECIALIST_ID, BEIRUT, false)).thenReturn(row(false));

        SpecialistLocationResponse added = service.add(SPECIALIST_ID, beirut(null));

        assertThat(added.primary()).isFalse();
        verify(locations, never()).clearPrimary(any());
    }

    @Test
    void shouldReplacePrimaryLocationWhenAsked() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.count(SPECIALIST_ID)).thenReturn(1);
        when(locations.insert(SPECIALIST_ID, BEIRUT, true)).thenReturn(row(true));

        service.add(SPECIALIST_ID, beirut(true));

        verify(locations).clearPrimary(SPECIALIST_ID);
    }

    @Test
    void shouldRejectDuplicateLocation() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.existsDuplicate(SPECIALIST_ID, null, BEIRUT)).thenReturn(true);

        assertApiError(() -> service.add(SPECIALIST_ID, beirut(null)), ErrorCode.LOCATION_ALREADY_EXISTS);

        verify(locations, never()).insert(any(), any(), anyBoolean());
    }

    @Test
    void shouldReportEveryMissingRequiredField() {
        var empty = new SpecialistLocationWriteRequest(null, null, null, null, " ", null, null, null, null);

        assertThatThrownBy(() -> service.add(SPECIALIST_ID, empty)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactlyInAnyOrder("country_id", "city"));
    }

    @Test
    void shouldRejectUnknownCountry() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(false);

        assertThatThrownBy(() -> service.add(SPECIALIST_ID, beirut(null))).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field").containsExactly("country_id"));
    }

    @ParameterizedTest
    @CsvSource({"90, 180", "-90, -180", "33.8938, 35.5018"})
    void shouldAcceptCoordinatesUpToTheLimits(String latitude, String longitude) {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.insert(any(), any(), anyBoolean())).thenReturn(row(true));

        SpecialistLocationResponse added = service.add(SPECIALIST_ID, at(latitude, longitude));

        assertThat(added.id()).isEqualTo(LOCATION_ID);
    }

    @ParameterizedTest
    @CsvSource({"90.0001, 0, latitude", "-90.0001, 0, latitude", "0, 180.0001, longitude", "0, -180.0001, longitude"})
    void shouldRejectCoordinatesOutsideTheLimits(String latitude, String longitude, String field) {
        assertThatThrownBy(() -> service.add(SPECIALIST_ID, at(latitude, longitude)))
                .isInstanceOfSatisfying(ValidationException.class,
                        e -> assertThat(e.fieldErrors()).extracting("field").containsExactly(field));
    }

    @Test
    void shouldKeepPrimaryFlagWhenUpdateOmitsIt() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.find(SPECIALIST_ID, LOCATION_ID)).thenReturn(Optional.of(row(true)));
        when(locations.update(SPECIALIST_ID, LOCATION_ID, BEIRUT, true)).thenReturn(Optional.of(row(true)));

        SpecialistLocationResponse updated = service.update(SPECIALIST_ID, LOCATION_ID, beirut(null));

        assertThat(updated.primary()).isTrue();
    }

    @Test
    void shouldMovePrimaryToUpdatedLocation() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.find(SPECIALIST_ID, LOCATION_ID)).thenReturn(Optional.of(row(false)));
        when(locations.update(SPECIALIST_ID, LOCATION_ID, BEIRUT, true)).thenReturn(Optional.of(row(true)));

        service.update(SPECIALIST_ID, LOCATION_ID, beirut(true));

        verify(locations).clearPrimary(SPECIALIST_ID);
    }

    @Test
    void shouldRefuseToUnsetPrimaryLocation() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.find(SPECIALIST_ID, LOCATION_ID)).thenReturn(Optional.of(row(true)));

        assertApiError(() -> service.update(SPECIALIST_ID, LOCATION_ID, beirut(false)), ErrorCode.PRIMARY_LOCATION_REQUIRED);

        verify(locations, never()).update(any(), any(), any(), anyBoolean());
    }

    @Test
    void shouldRefuseToDeletePrimaryWhileOthersRemain() {
        when(locations.find(SPECIALIST_ID, LOCATION_ID)).thenReturn(Optional.of(row(true)));
        when(locations.count(SPECIALIST_ID)).thenReturn(2);

        assertApiError(() -> service.delete(SPECIALIST_ID, LOCATION_ID), ErrorCode.PRIMARY_LOCATION_REQUIRED);

        verify(locations, never()).delete(any(), any());
    }

    @Test
    void shouldDeleteLastLocation() {
        when(locations.find(SPECIALIST_ID, LOCATION_ID)).thenReturn(Optional.of(row(true)));
        when(locations.count(SPECIALIST_ID)).thenReturn(1);
        when(locations.delete(SPECIALIST_ID, LOCATION_ID)).thenReturn(true);

        service.delete(SPECIALIST_ID, LOCATION_ID);

        verify(locations).delete(SPECIALIST_ID, LOCATION_ID);
    }

    @Test
    void shouldAnswerNotFoundForUnknownLocation() {
        when(locations.countryExists(COUNTRY_ID)).thenReturn(true);
        when(locations.find(SPECIALIST_ID, LOCATION_ID)).thenReturn(Optional.empty());

        assertApiError(() -> service.update(SPECIALIST_ID, LOCATION_ID, beirut(null)), ErrorCode.NOT_FOUND);
        assertApiError(() -> service.delete(SPECIALIST_ID, LOCATION_ID), ErrorCode.NOT_FOUND);
    }
}
