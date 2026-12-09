package com.nemouw.specialist.management;

import com.nemouw.common.enums.UserStatus;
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
    static final int MAX_PAGE_SIZE = 100;
    private static final int SEARCH_MAX_LENGTH = 100;

    record Query(Filter filter, int page, int pageSize) {
        int offset() {
            return (page - 1) * pageSize;
        }

        Query inSyndicate(UUID syndicateId) {
            return new Query(filter.inSyndicate(syndicateId), page, pageSize);
        }
    }

    private SpecialistListParser() {
    }

    /** Status, search and paging only; the syndicate comes from the path. */
    static Query forSyndicate(MultiValueMap<String, String> params) {
        return parse(params, false);
    }

    /** Adds the syndicate, specialty and country filters. */
    static Query forAdmin(MultiValueMap<String, String> params) {
        return parse(params, true);
    }

    private static Query parse(MultiValueMap<String, String> params, boolean admin) {
        Validator v = new Validator();
        Integer page = QueryParser.integer(params, "page", 1, QueryParser.MAX_PAGE, v);
        Integer pageSize = QueryParser.integer(params, "page_size", 1, MAX_PAGE_SIZE, v);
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
        return new Query(filter,
                page == null ? 1 : page,
                pageSize == null ? QueryParser.DEFAULT_PAGE_SIZE : pageSize);
    }
}