package com.nemouw.user.session;

import com.nemouw.support.ShippedProperties;
import com.nemouw.user.session.SessionRepository.ReplayedSession;
import com.nemouw.user.session.SessionRepository.RotatedSession;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import java.util.Optional;

import static com.nemouw.support.Fixtures.NOW;
import static com.nemouw.support.Fixtures.SESSION_ID;
import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.clientInfo;
import static com.nemouw.support.Fixtures.fixedClock;
import static com.nemouw.support.Fixtures.props;
import static com.nemouw.user.session.Jwts.decodeIgnoringExpiry;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SessionServiceTest {

    private static final SessionProperties SESSION_PROPS =
            ShippedProperties.bind("app.user.session", SessionProperties.class);
    private static final int REFRESH_REUSE_GRACE_SECONDS = (int) SESSION_PROPS.refreshReuseGrace().toSeconds();

    private static final String ROLE = "specialist";
    private static final String PRESENTED_REFRESH_TOKEN = "Hq7-Lm2_Xv9Tn4Rb1Zp8Cw5Kd3Fs0Ja6Ye2Ui7OgBnM";

    private final SessionRepository sessions = mock(SessionRepository.class);
    private final SessionService service = new SessionService(props(), SESSION_PROPS, sessions, Jwts.encoder(), fixedClock());

    @Test
    void shouldIssueAccessTokenForUserRoleAndSession() {
        when(sessions.insert(any(), any(), any(), anyInt())).thenReturn(SESSION_ID);

        IssuedSession issued = service.issue(USER_ID, ROLE, clientInfo());

        Jwt jwt = decodeIgnoringExpiry(issued.accessToken());
        assertThat(jwt.getSubject()).isEqualTo(USER_ID.toString());
        assertThat(jwt.getClaimAsString("role")).isEqualTo(ROLE);
        assertThat(jwt.getClaimAsString("sid")).isEqualTo(SESSION_ID.toString());
        assertThat(jwt.getHeaders().get("alg")).isEqualTo("HS256");
    }

    @Test
    void shouldExpireAccessTokenAfterFifteenMinutes() {
        when(sessions.insert(any(), any(), any(), anyInt())).thenReturn(SESSION_ID);

        IssuedSession issued = service.issue(USER_ID, ROLE, clientInfo());

        Jwt jwt = decodeIgnoringExpiry(issued.accessToken());
        assertThat(jwt.getIssuedAt()).isEqualTo(NOW);
        assertThat(jwt.getExpiresAt()).isEqualTo(NOW.plusSeconds(props().security().accessTtlSeconds()));
    }

    @Test
    void shouldGiveSessionTokenNoSetupScope() {
        when(sessions.insert(any(), any(), any(), anyInt())).thenReturn(SESSION_ID);

        Jwt jwt = decodeIgnoringExpiry(service.issue(USER_ID, ROLE, clientInfo()).accessToken());

        assertThat(new JwtGrantedAuthoritiesConverter().convert(jwt)).isEmpty();
    }

    @Test
    void shouldStoreOnlyHashOfRefreshToken() {
        when(sessions.insert(any(), any(), any(), anyInt())).thenReturn(SESSION_ID);
        ArgumentCaptor<String> storedHash = ArgumentCaptor.forClass(String.class);

        IssuedSession issued = service.issue(USER_ID, ROLE, clientInfo());

        verify(sessions).insert(eq(USER_ID), storedHash.capture(), eq(clientInfo()), eq(props().security().refreshTtlDays()));
        assertThat(storedHash.getValue())
                .isEqualTo(SessionService.sha256(issued.refreshToken()))
                .isNotEqualTo(issued.refreshToken());
        assertThat(issued.userId()).isEqualTo(USER_ID);
        assertThat(issued.role()).isEqualTo(ROLE);
    }

    @Test
    void shouldRotateToNewRefreshToken() {
        when(sessions.rotate(any(), any())).thenReturn(Optional.of(new RotatedSession(SESSION_ID, USER_ID, ROLE)));
        ArgumentCaptor<String> newHash = ArgumentCaptor.forClass(String.class);

        Optional<IssuedSession> rotated = service.rotate(PRESENTED_REFRESH_TOKEN);

        verify(sessions).rotate(eq(SessionService.sha256(PRESENTED_REFRESH_TOKEN)), newHash.capture());
        assertThat(rotated).isPresent();
        assertThat(rotated.get().refreshToken()).isNotEqualTo(PRESENTED_REFRESH_TOKEN);
        assertThat(newHash.getValue()).isEqualTo(SessionService.sha256(rotated.get().refreshToken()));
    }

    @Test
    void shouldRevokeSessionWhenStaleTokenIsReplayed() {
        when(sessions.findByPreviousHash(SessionService.sha256(PRESENTED_REFRESH_TOKEN), REFRESH_REUSE_GRACE_SECONDS))
                .thenReturn(Optional.of(new ReplayedSession(SESSION_ID, USER_ID, false)));

        Optional<ReplayedSession> replay = service.revokeIfReplayed(PRESENTED_REFRESH_TOKEN);

        assertThat(replay).contains(new ReplayedSession(SESSION_ID, USER_ID, false));
        verify(sessions).revoke(SESSION_ID);
    }

    @Test
    void shouldReturnNothingForUnknownRefreshToken() {
        when(sessions.rotate(any(), any())).thenReturn(Optional.empty());

        assertThat(service.rotate(PRESENTED_REFRESH_TOKEN)).isEmpty();
    }

    @Test
    void shouldNotRevokeReplayInsideGraceWindow() {
        when(sessions.findByPreviousHash(any(), anyInt()))
                .thenReturn(Optional.of(new ReplayedSession(SESSION_ID, USER_ID, true)));

        Optional<ReplayedSession> replay = service.revokeIfReplayed(PRESENTED_REFRESH_TOKEN);

        assertThat(replay).isEmpty();
        verify(sessions, never()).revoke(any());
    }
}
