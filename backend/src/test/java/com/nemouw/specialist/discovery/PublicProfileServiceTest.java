package com.nemouw.specialist.discovery;

import com.nemouw.common.enums.LocaleCode;
import com.nemouw.common.exception.ErrorCode;
import com.nemouw.common.time.PlatformTime;
import com.nemouw.media.api.PublicMediaUrls;
import com.nemouw.specialist.discovery.DiscoveryDtos.PublicCredential;
import com.nemouw.specialist.discovery.DiscoveryDtos.SpecialistPublicProfile;
import com.nemouw.specialist.discovery.DiscoveryDtos.SyndicateRef;
import com.nemouw.specialist.discovery.PublicProfileRepository.Credential;
import com.nemouw.specialist.discovery.PublicProfileRepository.Profile;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.nemouw.support.Fixtures.assertApiError;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PublicProfileServiceTest {
    private static final UUID SPECIALIST_ID = UUID.fromString("0e6d3a94-7c12-4f8b-b5a1-9d2e4c7f1b63");
    private static final UUID SYNDICATE_ID = UUID.fromString("9c2f6a18-35de-4b07-91a4-6d8e0f3b7c25");
    /** Already June 2 in Beirut, still June 1 in UTC. */
    private static final Clock LATE_EVENING = Clock.fixed(Instant.parse("2026-06-01T22:30:00Z"), ZoneOffset.UTC);

    private final PublicProfileRepository repository = mock(PublicProfileRepository.class);
    private final PublicProfileService service = new PublicProfileService(repository, mock(PublicMediaUrls.class),
            new PlatformTime(LATE_EVENING, ZoneId.of("Asia/Beirut")));

    private static Profile profile(String contentLocale) {
        return new Profile(SPECIALIST_ID, "amira", "Amira", "Haddad", null, null, 5, "ar", null, null, null,
                null, null, "USD", null, null, SYNDICATE_ID, "Order of Physiotherapists", contentLocale,
                null, null, null);
    }

    @Test
    void shouldFindProfileByNormalizedUsername() {
        when(repository.find("amira", "en")).thenReturn(Optional.of(profile("en")));

        SpecialistPublicProfile found = service.get(" Amira ", LocaleCode.EN);

        assertThat(found.id()).isEqualTo(SPECIALIST_ID);
    }

    @Test
    void shouldReportLocaleOfReturnedContent() {
        when(repository.find("amira", "fr")).thenReturn(Optional.of(profile("en")));

        SpecialistPublicProfile found = service.get("amira", LocaleCode.FR);

        assertThat(found.locale()).isEqualTo(LocaleCode.EN);
    }

    @Test
    void shouldReportRequestedLocaleWhenThereIsNoContent() {
        when(repository.find("amira", "fr")).thenReturn(Optional.of(profile(null)));

        SpecialistPublicProfile found = service.get("amira", LocaleCode.FR);

        assertThat(found.locale()).isEqualTo(LocaleCode.FR);
    }

    @Test
    void shouldShowCredentialsValidOnBeirutDateWithTheirSyndicate() {
        when(repository.find("amira", "en")).thenReturn(Optional.of(profile("en")));
        when(repository.credentials(SPECIALIST_ID, LocalDate.of(2026, 6, 2))).thenReturn(List.of(new Credential(
                "degree", "BSc", "Lebanese University", null, null, OffsetDateTime.parse("2026-02-01T08:00:00Z"))));

        SpecialistPublicProfile found = service.get("amira", LocaleCode.EN);

        assertThat(found.credentials()).containsExactly(new PublicCredential("degree", "BSc", "Lebanese University",
                null, null, Instant.parse("2026-02-01T08:00:00Z"),
                new SyndicateRef(SYNDICATE_ID, "Order of Physiotherapists")));
    }

    @Test
    void shouldAnswerNotFoundForHiddenOrUnknownSpecialist() {
        when(repository.find("ghost", "en")).thenReturn(Optional.empty());

        assertApiError(() -> service.get("ghost", LocaleCode.EN), ErrorCode.NOT_FOUND);
    }
}
