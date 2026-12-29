package com.nemouw.specialist.discovery;

import com.nemouw.common.enums.LocaleCode;
import com.nemouw.common.time.PlatformTime;
import com.nemouw.media.api.PublicMediaUrls;
import com.nemouw.specialist.discovery.DiscoveryDtos.SearchResultLocation;
import com.nemouw.specialist.discovery.DiscoveryDtos.SpecialistSearchPage;
import com.nemouw.specialist.discovery.DiscoveryDtos.SpecialistSearchResult;
import com.nemouw.specialist.discovery.SpecialistSearchRepository.Row;
import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;

import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static com.nemouw.support.Fixtures.fixedClock;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DiscoveryServiceTest {
    private static final UUID AMIRA = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");
    private static final UUID KARIM = UUID.fromString("e27f5c08-1d93-4b6a-8f40-6c9b3a7d2e51");
    private static final UUID BACK_PAIN = UUID.fromString("1c7e4b20-5f98-4d3a-b6e1-8a2d9c0f7e35");
    private static final UUID COUNTRY_ID = UUID.fromString("5d0c7b1e-93f4-4a26-8e5d-1b7c9a3f6e42");

    private final SpecialistSearchRepository repository = mock(SpecialistSearchRepository.class);
    private final PublicMediaUrls mediaUrls = mock(PublicMediaUrls.class);
    private final DiscoveryService service = new DiscoveryService(repository, mediaUrls,
            new PlatformTime(fixedClock(), ZoneId.of("Asia/Beirut")));

    private static Row row(UUID id, String username, String pictureKey, Double distanceKm) {
        return new Row(id, username, "First", "Last", null, pictureKey, 5, "ar", null, null, "USD",
                null, null, null, null, "Beirut", COUNTRY_ID, distanceKm);
    }

    @Test
    void shouldCombineEachSpecialistWithOwnConditionsAndLocations() {
        SearchResultLocation beirut = new SearchResultLocation(COUNTRY_ID, "Beirut", true);
        when(repository.page(any())).thenReturn(List.of(row(AMIRA, "amira", "a.webp", 2.449), row(KARIM, "karim", null, null)));
        when(repository.count(any())).thenReturn(12L);
        when(repository.conditionIds(List.of(AMIRA, KARIM))).thenReturn(Map.of(AMIRA, List.of(BACK_PAIN)));
        when(repository.locations(List.of(AMIRA, KARIM))).thenReturn(Map.of(AMIRA, List.of(beirut)));
        when(mediaUrls.urlFor("a.webp")).thenReturn("https://media.nemouw.com/a.webp");

        SpecialistSearchPage page = service.search(new LinkedMultiValueMap<>());

        assertThat(page.total()).isEqualTo(12);
        SpecialistSearchResult amira = page.data().get(0);
        assertThat(amira.username()).isEqualTo("amira");
        assertThat(amira.profilePictureUrl()).isEqualTo("https://media.nemouw.com/a.webp");
        assertThat(amira.primaryLanguage()).isEqualTo(LocaleCode.AR);
        assertThat(amira.distanceKm()).isEqualTo(2.4);
        assertThat(amira.treatedConditionIds()).containsExactly(BACK_PAIN);
        assertThat(amira.locations()).containsExactly(beirut);
        SpecialistSearchResult karim = page.data().get(1);
        assertThat(karim.distanceKm()).isNull();
        assertThat(karim.treatedConditionIds()).isEmpty();
        assertThat(karim.locations()).isEmpty();
    }

    @Test
    void shouldReturnEmptyPageWithoutMatches() {
        when(repository.page(any())).thenReturn(List.of());

        SpecialistSearchPage page = service.search(new LinkedMultiValueMap<>());

        assertThat(page.data()).isEmpty();
        assertThat(page.total()).isZero();
    }
}
