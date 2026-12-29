package com.nemouw.user.session;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.PlainJWT;
import com.nimbusds.jwt.SignedJWT;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtValidationException;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

import static com.nemouw.support.Fixtures.JWT_SECRET;
import static com.nemouw.support.Fixtures.OTHER_SECRET;
import static com.nemouw.support.Fixtures.SESSION_ID;
import static com.nemouw.support.Fixtures.USER_ID;
import static com.nemouw.support.Fixtures.props;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class JwtConfigTest {

    // The decoder reads the system clock, so fixed dates far on either side of today keep the results stable.
    private static final Instant ISSUED_AT = Instant.parse("2020-01-01T10:00:00Z");
    private static final Instant LONG_PAST = Instant.parse("2020-01-01T10:15:00Z");
    private static final Instant FAR_FUTURE = Instant.parse("2100-01-01T10:00:00Z");

    private final SessionRepository sessions = mock(SessionRepository.class);
    private final JwtConfig config = new JwtConfig();
    private final JwtEncoder encoder = config.jwtEncoder(props());
    private final JwtDecoder decoder = config.jwtDecoder(props(), new ActiveSessionValidator(sessions));

    private static String sign(JwtEncoder with, JwtClaimsSet claims) {
        return with.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
    }

    private static JwtClaimsSet sessionClaims(Instant issuedAt, Instant expiresAt) {
        return JwtClaimsSet.builder()
                .subject(USER_ID.toString())
                .claim("role", "specialist")
                .claim("sid", SESSION_ID.toString())
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .build();
    }

    private static String reencodePayload(String token, String from, String to) {
        String[] parts = token.split("\\.");
        String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        String changed = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.replace(from, to).getBytes(StandardCharsets.UTF_8));
        return parts[0] + "." + changed + "." + parts[2];
    }

    private void sessionIsLive() {
        when(sessions.isActive(SESSION_ID, USER_ID))
                .thenReturn(true);
    }

    @Test
    void shouldAcceptFreshTokenOfLiveSession() {
        sessionIsLive();
        String token = sign(encoder, sessionClaims(ISSUED_AT, FAR_FUTURE));

        Jwt jwt = decoder.decode(token);

        assertThat(jwt.getSubject()).isEqualTo(USER_ID.toString());
        assertThat(jwt.getClaimAsString("role")).isEqualTo("specialist");
    }

    @Test
    void shouldRejectExpiredToken() {
        sessionIsLive();
        String token = sign(encoder, sessionClaims(ISSUED_AT, LONG_PAST));

        assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(JwtValidationException.class);
    }

    @Test
    void shouldRejectTokenOfRevokedSession() {
        when(sessions.isActive(any(), any()))
                .thenReturn(false);

        String token = sign(
                encoder,
                sessionClaims(ISSUED_AT, FAR_FUTURE)
        );

        assertThatThrownBy(() -> decoder.decode(token))
                .isInstanceOf(JwtValidationException.class);
    }

    @Test
    void shouldRejectTokenSignedWithAnotherSecret() {
        sessionIsLive();
        JwtEncoder stranger = new NimbusJwtEncoder(new ImmutableSecret<>(JwtConfig.hmacKey(OTHER_SECRET)));
        String token = sign(stranger, sessionClaims(ISSUED_AT, FAR_FUTURE));

        assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(BadJwtException.class);
    }

    @Test
    void shouldRejectTamperedToken() {
        sessionIsLive();
        String genuine = sign(encoder, sessionClaims(ISSUED_AT, FAR_FUTURE));
        String tampered = reencodePayload(genuine, "\"specialist\"", "\"admin\"");

        assertThatThrownBy(() -> decoder.decode(tampered)).isInstanceOf(BadJwtException.class);
    }

    @Test
    void shouldRejectOtherSigningAlgorithm() throws Exception {
        sessionIsLive();
        SignedJWT forged = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject(USER_ID.toString())
                .claim("sid", SESSION_ID.toString())
                .expirationTime(Date.from(FAR_FUTURE))
                .build());
        forged.sign(new MACSigner(JWT_SECRET.getBytes(StandardCharsets.UTF_8)));
        String token = forged.serialize();

        assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(BadJwtException.class);
    }

    @Test
    void shouldRejectUnsignedToken() {
        sessionIsLive();
        String token = new PlainJWT(new JWTClaimsSet.Builder()
                .subject(USER_ID.toString())
                .claim("sid", SESSION_ID.toString())
                .expirationTime(Date.from(FAR_FUTURE))
                .build()).serialize();

        assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(BadJwtException.class);
    }

    @Test
    void shouldRejectTextThatIsNotAJwt() {
        assertThatThrownBy(() -> decoder.decode("not.a.jwt")).isInstanceOf(BadJwtException.class);
    }
}
