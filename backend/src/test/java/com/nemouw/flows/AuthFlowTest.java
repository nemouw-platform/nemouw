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
import org.springframework.http.ResponseCookie;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;
import org.springframework.util.MultiValueMap;

import java.util.Map;
import java.util.UUID;

import static com.nemouw.support.TestData.PASSWORD;

@Tag("integration")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("integration")
@Import(IntegrationTestConfig.class)
class AuthFlowTest {
    private static final String EMAIL = "amira.haddad@clinicmail.org";
    private static final Map<String, String> SIGNUP = Map.of("role", "specialist",
            "first_name", "Amira", "last_name", "Haddad", "email", EMAIL, "locale", "en");

    @Autowired
    private TestData data;
    private RestTestClient api;
    private UUID syndicateId;

    @BeforeEach
    void setUp(@LocalServerPort int port) {
        data.clearDatabase();
        syndicateId = data.createSyndicate();
        api = RestTestClient.bindToServer().baseUrl("http://localhost:" + port + "/v1").build();
    }

    private ResponseSpec post(String path, Map<String, String> body) {
        return api.post().uri(path).body(body).exchange();
    }

    private ResponseSpec login(String email) {
        return post("/auth/login", Map.of("identifier", email, "password", PASSWORD));
    }

    private ResponseSpec refresh(String refreshToken) {
        return api.post().uri("/auth/refresh").cookie("refresh_token", refreshToken).exchange();
    }

    /** An endpoint that needs a session, so it shows if one still works. */
    private ResponseSpec readStaffList(String accessToken) {
        return api.get().uri("/syndicates/" + syndicateId + "/staff").cookie("access_token", accessToken).exchange();
    }

    private static String cookie(ResponseSpec response, String name) {
        MultiValueMap<String, ResponseCookie> cookies = response.expectStatus().isOk().returnResult().getResponseCookies();
        return cookies.getFirst(name).getValue();
    }

    @Test
    void shouldSignUpVerifyEmailAndLogIn() {
        post("/auth/signup", SIGNUP).expectStatus().isCreated();
        String setupToken = cookie(post("/auth/verify-otp", Map.of("email", EMAIL, "code", "123456")), "access_token");
        api.post().uri("/auth/password/setup").cookie("access_token", setupToken).body(Map.of("password", PASSWORD))
                .exchange().expectStatus().isOk();

        ResponseSpec response = login(EMAIL);

        response.expectStatus().isOk().expectBody().jsonPath("$.role").isEqualTo("specialist");
    }

    @Test
    void shouldRejectOldSessionAfterLogout() {
        TestUser staff = data.createStaffOf(syndicateId);
        ResponseSpec session = login(staff.email());
        String accessToken = cookie(session, "access_token");
        readStaffList(accessToken).expectStatus().isOk();

        api.post().uri("/auth/logout").cookie("refresh_token", cookie(session, "refresh_token"))
                .exchange().expectStatus().isNoContent();

        readStaffList(accessToken).expectStatus().isUnauthorized();
    }

    @Test
    void shouldRevokeSessionWhenRotatedRefreshTokenIsReplayed() {
        TestUser staff = data.createStaffOf(syndicateId);
        String stolenToken = cookie(login(staff.email()), "refresh_token");
        ResponseSpec rotated = refresh(stolenToken);
        String accessToken = cookie(rotated, "access_token");
        readStaffList(accessToken).expectStatus().isOk();

        refresh(stolenToken).expectStatus().isUnauthorized();

        refresh(cookie(rotated, "refresh_token")).expectStatus().isUnauthorized();
        readStaffList(accessToken).expectStatus().isUnauthorized();
    }

    @Test
    void shouldRejectSignupWithTakenEmail() {
        TestUser existing = data.createUser("specialist");
        Map<String, String> request = Map.of("role", "specialist",
                "first_name", "Karim", "last_name", "Nassar", "email", existing.email(), "locale", "en");

        ResponseSpec response = post("/auth/signup", request);

        response.expectStatus().isEqualTo(409).expectBody().jsonPath("$.code").isEqualTo("EMAIL_TAKEN");
        login(existing.email()).expectStatus().isOk();
    }
}
