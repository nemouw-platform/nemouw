package com.nemouw.flows;

import com.nemouw.support.IntegrationTestConfig;
import com.nemouw.support.TestData;
import com.nemouw.support.TestData.TestUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import java.util.Map;
import java.util.UUID;

import static com.nemouw.support.TestData.PASSWORD;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Tag("integration")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("integration")
@Import(IntegrationTestConfig.class)
class SpecialistVerificationFlowTest {
    private static final byte[] PDF = "%PDF-1.4\n1 0 obj\nendobj\n%%EOF\n".getBytes();

    @Autowired
    private TestData data;
    @Autowired
    private JdbcClient jdbc;
    private RestTestClient api;

    private UUID syndicateId;
    private String specialist;
    private String staff;

    @BeforeEach
    void setUp(@LocalServerPort int port) {
        data.clearDatabase();
        api = RestTestClient.bindToServer().baseUrl("http://localhost:" + port + "/v1").build();
        syndicateId = data.createSyndicate();
        specialist = logIn(data.createUser("specialist"));
        staff = logIn(data.createStaffOf(syndicateId));
    }

    /** Returns the access token. */
    private String logIn(TestUser user) {
        return api.post().uri("/auth/login").body(Map.of("identifier", user.email(), "password", PASSWORD)).exchange()
                .expectStatus().isOk().returnResult().getResponseCookies().getFirst("access_token").getValue();
    }

    private ResponseSpec get(String accessToken, String path) {
        return api.get().uri(path).cookie("access_token", accessToken).exchange();
    }

    private ResponseSpec post(String accessToken, String path) {
        return api.post().uri(path).cookie("access_token", accessToken).exchange();
    }

    private ResponseSpec onboard(String accessToken, String username) {
        return api.post().uri("/specialists/me").cookie("access_token", accessToken)
                .body(Map.of("username", username, "syndicate_id", syndicateId, "syndicate_member_number", "M-1042"))
                .exchange();
    }

    private String submitCredential() {
        MultipartBodyBuilder form = new MultipartBodyBuilder();
        form.part("credential_type", "degree");
        form.part("title", "BSc Physiotherapy");
        form.part("issuing_organization", "Lebanese University");
        form.part("document", new ByteArrayResource(PDF)).filename("degree.pdf").contentType(MediaType.APPLICATION_PDF);
        return idOf(api.post().uri("/specialists/me/credentials").cookie("access_token", specialist)
                .contentType(MediaType.MULTIPART_FORM_DATA).body(form.build()).exchange());
    }

    private static String idOf(ResponseSpec created) {
        return (String) created.expectStatus().isCreated().expectBody(Map.class).returnResult().getResponseBody().get("id");
    }

    @Test
    void shouldShowSpecialistInSearchOnceVerified() {
        String specialistId = idOf(onboard(specialist, "amira"));
        api.get().uri("/specialists").exchange().expectBody().jsonPath("$.total").isEqualTo(0);

        post(staff, "/specialists/by-id/" + specialistId + "/verify").expectStatus().isOk();

        api.get().uri("/specialists").exchange().expectStatus().isOk()
                .expectBody().jsonPath("$.data[0].username").isEqualTo("amira");
    }

    @Test
    void shouldNotLetOtherSyndicateVerifySpecialist() {
        String specialistId = idOf(onboard(specialist, "amira"));
        String otherStaff = logIn(data.createStaffOf(data.createSyndicate()));

        post(otherStaff, "/specialists/by-id/" + specialistId + "/verify").expectStatus().isForbidden();

        get(specialist, "/specialists/me").expectBody().jsonPath("$.verification_status").isEqualTo("pending");
    }

    @Test
    void shouldRejectTakenUsername() {
        onboard(specialist, "amira").expectStatus().isCreated();
        String secondSpecialist = logIn(data.createUser("specialist"));

        ResponseSpec response = onboard(secondSpecialist, "amira");

        response.expectStatus().isEqualTo(409).expectBody().jsonPath("$.code").isEqualTo("USERNAME_TAKEN");
        get(secondSpecialist, "/specialists/me").expectStatus().isNotFound();
    }

    /** Uses SQL because the API refuses these changes before they reach the database triggers. */
    @Test
    void shouldLockSyndicateAndMemberNumberInDatabaseOnceVerified() {
        UUID specialistId = UUID.fromString(idOf(onboard(specialist, "amira")));
        UUID otherSyndicateId = data.createSyndicate();
        post(staff, "/specialists/by-id/" + specialistId + "/verify").expectStatus().isOk();

        assertThatThrownBy(() -> jdbc.sql("UPDATE specialists SET syndicate_member_number = 'M-9' WHERE id = :id")
                .param("id", specialistId).update())
                .hasMessageContaining("syndicate_member_number cannot change once verified");
        assertThatThrownBy(() -> jdbc.sql("UPDATE specialists SET syndicate_id = :syndicate WHERE id = :id")
                .param("syndicate", otherSyndicateId).param("id", specialistId).update())
                .hasMessageContaining("syndicate_id cannot change once verified");
    }

    @Test
    void shouldShowCredentialAsVerifiedAfterReview() {
        onboard(specialist, "amira");
        String credentialId = submitCredential();

        post(staff, "/credentials/" + credentialId + "/verify").expectStatus().isOk();

        get(specialist, "/specialists/me/credentials/" + credentialId).expectStatus().isOk()
                .expectBody().jsonPath("$.verification_status").isEqualTo("verified");
    }

    @Test
    void shouldNotLetOtherSyndicateVerifyCredential() {
        onboard(specialist, "amira");
        String credentialId = submitCredential();
        String otherStaff = logIn(data.createStaffOf(data.createSyndicate()));

        post(otherStaff, "/credentials/" + credentialId + "/verify").expectStatus().isForbidden();

        get(specialist, "/specialists/me/credentials/" + credentialId)
                .expectBody().jsonPath("$.verification_status").isEqualTo("pending");
    }

    /** Reads the queue with SQL because no endpoint shows it. */
    @Test
    void shouldQueueDocumentForS3RemovalWhenCredentialIsWithdrawn() {
        onboard(specialist, "amira");
        String credentialId = submitCredential();
        String documentKey = jdbc.sql("SELECT s3_key FROM media").query(String.class).single();

        api.delete().uri("/specialists/me/credentials/" + credentialId).cookie("access_token", specialist)
                .exchange().expectStatus().isNoContent();

        assertThat(jdbc.sql("SELECT s3_key FROM media_purge_queue").query(String.class).list())
                .containsExactly(documentKey);
    }
}
