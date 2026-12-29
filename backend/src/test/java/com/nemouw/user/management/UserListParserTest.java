package com.nemouw.user.management;

import com.nemouw.common.enums.UserRole;
import com.nemouw.common.enums.UserStatus;
import com.nemouw.common.exception.ValidationException;
import com.nemouw.user.management.ManagedUserRepository.Filter;
import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UserListParserTest {

    @Test
    void shouldParseFiltersAndTrimSearch() {
        MultiValueMap<String, String> params = new LinkedMultiValueMap<>(Map.of("role", List.of("specialist"),
                "user_status", List.of("suspended"), "search", List.of(" amira ")));

        var query = UserListParser.parse(params);

        assertThat(query.filter()).isEqualTo(new Filter(UserRole.SPECIALIST, UserStatus.SUSPENDED, "amira"));
    }

    @Test
    void shouldApplyNoFilterWithoutParameters() {
        MultiValueMap<String, String> params = new LinkedMultiValueMap<>(Map.of("search", List.of("   ")));

        var query = UserListParser.parse(params);

        assertThat(query.filter()).isEqualTo(new Filter(null, null, null));
        assertThat(query.pagination().page()).isEqualTo(1);
    }

    @Test
    void shouldReportEveryBadParameterAtOnce() {
        MultiValueMap<String, String> params = new LinkedMultiValueMap<>(Map.of("role", List.of("boss"),
                "user_status", List.of("gone"), "page", List.of("0"), "search", List.of("a".repeat(255))));

        assertThatThrownBy(() -> UserListParser.parse(params)).isInstanceOfSatisfying(ValidationException.class,
                e -> assertThat(e.fieldErrors()).extracting("field")
                        .containsExactlyInAnyOrder("role", "user_status", "page", "search"));
    }
}
