package com.nemouw.specialist.management;

import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.specialist.management.SpecialistListParser.Query;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;
import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SpecialistListParserTest {
    private static final UUID ID = UUID.fromString("11111111-1111-1111-1111-111111111111");

    private static MultiValueMap<String, String> params(String... keyValues) {
        var map = new LinkedMultiValueMap<String, String>();
        for (int i = 0; i < keyValues.length; i += 2) map.add(keyValues[i], keyValues[i + 1]);
        return map;
    }

    private static void assertRejectedFields(MultiValueMap<String, String> params, String... fields) {
        assertThatThrownBy(() -> SpecialistListParser.forAdmin(params))
                .isInstanceOfSatisfying(ValidationException.class, e ->
                        assertThat(e.fieldErrors()).extracting(FieldError::field).containsExactlyInAnyOrder(fields));
    }

    @Test
    void defaultsToTheFirstPageOfTwentyWithNoFilters() {
        Query query = SpecialistListParser.forAdmin(params());

        assertThat(query.page()).isEqualTo(1);
        assertThat(query.pageSize()).isEqualTo(20);
        assertThat(query.filter()).isEqualTo(new ManagedSpecialistRepository.Filter(null, null, null, null, null, null));
    }

    @Test
    void readsEveryAdminFilter() {
        Query query = SpecialistListParser.forAdmin(params(
                "verification_status", "pending", "user_status", "suspended", "syndicate_id", ID.toString(),
                "specialty_id", ID.toString(), "country_id", ID.toString(), "page", "3", "page_size", "50"));

        assertThat(query.filter().verificationStatus()).isEqualTo(SpecialistVerificationStatus.PENDING);
        assertThat(query.filter().userStatus()).isEqualTo(UserStatus.SUSPENDED);
        assertThat(query.filter().syndicateId()).isEqualTo(ID);
        assertThat(query.filter().specialtyId()).isEqualTo(ID);
        assertThat(query.filter().countryId()).isEqualTo(ID);
        assertThat(query.offset()).isEqualTo(100);
    }

    @Test
    void ignoresScopeFiltersOnASyndicateList() {
        Query query = SpecialistListParser.forSyndicate(params(
                "syndicate_id", ID.toString(), "specialty_id", ID.toString(), "country_id", "not-a-uuid"));

        assertThat(query.filter().syndicateId()).isNull();
        assertThat(query.filter().specialtyId()).isNull();
        assertThat(query.filter().countryId()).isNull();
    }

    @Test
    void scopesTheQueryToTheSyndicateFromThePath() {
        Query query = SpecialistListParser.forSyndicate(params("verification_status", "active")).inSyndicate(ID);

        assertThat(query.filter().syndicateId()).isEqualTo(ID);
        assertThat(query.filter().verificationStatus()).isEqualTo(SpecialistVerificationStatus.ACTIVE);
    }

    @Test
    void trimsAndLowercasesTheSearchText() {
        assertThat(SpecialistListParser.forAdmin(params("search", "  Dr.Jane ")).filter().search())
                .isEqualTo("dr.jane");
    }

    @Test
    void treatsABlankSearchAsNoSearch() {
        assertThat(SpecialistListParser.forAdmin(params("search", "   ")).filter().search()).isNull();
    }

    @Test
    void reportsEveryBadParameterAtOnce() {
        assertRejectedFields(params("verification_status", "nope", "user_status", "nope", "syndicate_id", "x"),
                "verification_status", "user_status", "syndicate_id");
    }

    @Test
    void rejectsPagingOutsideTheAllowedRange() {
        assertRejectedFields(params("page", "0", "page_size", "101"), "page", "page_size");
    }

    @Test
    void rejectsASearchLongerThanTheLimit() {
        assertRejectedFields(params("search", "a".repeat(101)), "search");
    }
}