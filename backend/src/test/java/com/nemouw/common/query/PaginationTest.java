package com.nemouw.common.query;

import com.nemouw.common.exception.ValidationException;
import com.nemouw.common.util.Validator;
import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

public class PaginationTest {
    @Test
    void pagingDefaultsAndCap() {
        var v = new Validator();

        Pagination pagination = QueryParser.paging(new LinkedMultiValueMap<>(), 100, v);

        assertThat(pagination).isEqualTo(new Pagination(1, 20));
        assertThat(pagination.offset()).isZero();
        v.throwIfInvalid();
    }

    @Test
    void pagingReportsBadValuesAndFallsBackToDefaults() {
        MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
        params.add("page", "0");
        params.add("page_size", "101");
        var v = new Validator();

        Pagination pagination = QueryParser.paging(params, 100, v);

        assertThat(pagination).isEqualTo(new Pagination(1, 20));
        assertThatThrownBy(v::throwIfInvalid).isInstanceOf(ValidationException.class);
    }

    @Test
    void pagingOffsetSkipsEarlierPages() {
        assertThat(new Pagination(3, 50).offset()).isEqualTo(100);
    }
}
