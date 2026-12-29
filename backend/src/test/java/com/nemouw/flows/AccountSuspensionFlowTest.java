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
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

import java.util.Map;
import java.util.UUID;

import static com.nemouw.support.TestData.PASSWORD;

@Tag("integration")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("integration")
@Import(IntegrationTestConfig.class)
class AccountSuspensionFlowTest {
    @Autowired
    private TestData data;
    private RestTestClient api;
    private UUID syndicateId;

    private TestUser target;
    private String targetSession;

    @BeforeEach
    void setUp(@LocalServerPort int port) {
        data.clearDatabase();
        syndicateId = data.createSyndicate();
        api = RestTestClient.bindToServer().baseUrl("http://localhost:" + port + "/v1").build();
        target = data.createStaffOf(syndicateId);
        targetSession = logIn(target);
    }

    /** Returns the access token. */
    private String logIn(TestUser user) {
        return api.post().uri("/auth/login").body(Map.of("identifier", user.email(), "password", PASSWORD)).exchange()
                .expectStatus().isOk().returnResult().getResponseCookies().getFirst("access_token").getValue();
    }

    private ResponseSpec suspendTarget(String accessToken) {
        return api.post().uri("/admin/users/" + target.id() + "/suspend").cookie("access_token", accessToken).exchange();
    }

    /** An endpoint that needs a session, so it shows if one still works. */
    private ResponseSpec readStaffList(String accessToken) {
        return api.get().uri("/syndicates/" + syndicateId + "/staff").cookie("access_token", accessToken).exchange();
    }

    @Test
    void shouldEndOpenSessionWhenAdminSuspendsUser() {
        String admin = logIn(data.createUser("admin"));
        readStaffList(targetSession).expectStatus().isOk();

        suspendTarget(admin).expectStatus().isOk();

        readStaffList(targetSession).expectStatus().isUnauthorized();
    }

    @Test
    void shouldNotLetSpecialistSuspendUser() {
        String specialist = logIn(data.createUser("specialist"));

        suspendTarget(specialist).expectStatus().isForbidden();

        readStaffList(targetSession).expectStatus().isOk();
    }
}
