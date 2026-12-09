package com.nemouw.specialist.management;

import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.exception.FieldError;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.common.query.ListQuery;
import com.nemouw.common.query.Pagination;
import com.nemouw.specialist.management.ManagedSpecialistRepository.Filter;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;
import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SpecialistListParserTest {
    private static final UUID ID = UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final UUID SYNDICATE = UUID.fromString("22222222-2222-2222-2222-222222222222");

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
        ListQuery<Filter> query = SpecialistListParser.forAdmin(params());

        assertThat(query.pagination()).isEqualTo(new Pagination(1, 20));
        assertThat(query.filter()).isEqualTo(new Filter(null, null, null, null, null, null));
    }

    @Test
    void readsEveryAdminFilter() {
        ListQuery<Filter> query = SpecialistListParser.forAdmin(params(
                "verification_status", "pending", "user_status", "suspended", "syndicate_id", ID.toString(),
                "specialty_id", ID.toString(), "country_id", ID.toString(), "page", "3", "page_size", "50"));

        assertThat(query.filter()).isEqualTo(new Filter(SpecialistVerificationStatus.PENDING, UserStatus.SUSPENDED,
                ID, ID, ID, null));
        assertThat(query.pagination().offset()).isEqualTo(100);
    }

    @Test
    void ignoresScopeFiltersOnASyndicateList() {
        ListQuery<Filter> query = SpecialistListParser.forSyndicate(SYNDICATE, params(
                "syndicate_id", ID.toString(), "specialty_id", ID.toString(), "country_id", "not-a-uuid"));

        assertThat(query.filter()).isEqualTo(new Filter(null, null, SYNDICATE, null, null, null));
    }

    @Test
    void scopesASyndicateListToTheSyndicateFromThePath() {
        ListQuery<Filter> query = SpecialistListParser.forSyndicate(SYNDICATE, params("verification_status", "active"));

        assertThat(query.filter().syndicateId()).isEqualTo(SYNDICATE);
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