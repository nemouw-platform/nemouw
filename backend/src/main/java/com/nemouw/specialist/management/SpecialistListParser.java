package com.nemouw.specialist.management;

import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.query.ListQuery;
import com.nemouw.common.query.Pagination;
import com.nemouw.common.query.QueryParser;
import com.nemouw.common.util.TextNormalizer;
import com.nemouw.common.util.Validator;
import com.nemouw.specialist.management.ManagedSpecialistRepository.Filter;
import com.nemouw.specialist.profile.SpecialistVerificationStatus;
import org.springframework.util.MultiValueMap;

import java.util.Locale;
import java.util.UUID;

/** Validates the list query parameters; reports every bad parameter at once. */
final class SpecialistListParser {
    private static final int SEARCH_MAX_LENGTH = 100;

    private SpecialistListParser() {
    }

    /** Status, search and pagination only; the syndicate comes from the path. */
    static ListQuery<Filter> forSyndicate(UUID syndicateId, MultiValueMap<String, String> params) {
        ListQuery<Filter> query = parse(params, false);
        return new ListQuery<>(query.filter().inSyndicate(syndicateId), query.pagination());
    }

    /** Adds the syndicate, specialty and country filters. */
    static ListQuery<Filter> forAdmin(MultiValueMap<String, String> params) {
        return parse(params, true);
    }

    private static ListQuery<Filter> parse(MultiValueMap<String, String> params, boolean admin) {
        Validator v = new Validator();
        Pagination pagination = QueryParser.paging(params, QueryParser.MAX_PAGE_SIZE, v);
        SpecialistVerificationStatus verification =
                QueryParser.option(params, "verification_status", SpecialistVerificationStatus::tryFrom, v);
        UserStatus userStatus = QueryParser.option(params, "user_status", UserStatus::tryFrom, v);
        String search = TextNormalizer.blankToNull(params.getFirst("search"));
        v.maxLength("search", search, SEARCH_MAX_LENGTH);
        UUID syndicateId = admin ? QueryParser.uuid(params, "syndicate_id", v) : null;
        UUID specialtyId = admin ? QueryParser.uuid(params, "specialty_id", v) : null;
        UUID countryId = admin ? QueryParser.uuid(params, "country_id", v) : null;
        v.throwIfInvalid();

        Filter filter = new Filter(verification, userStatus, syndicateId, specialtyId, countryId,
                search == null ? null : search.toLowerCase(Locale.ROOT));
        return new ListQuery<>(filter, pagination);
    }
}