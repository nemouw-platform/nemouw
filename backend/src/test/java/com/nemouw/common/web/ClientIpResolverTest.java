package com.nemouw.common.web;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class ClientIpResolverTest {

    private static final String REAL_CLIENT = "198.51.100.9";
    private static final String PUBLIC_PEER = "203.0.113.7";
    private static final String NGINX_PEER = "10.0.4.12";

    @Test
    void shouldUseConnectionAddressWhenNoProxyIsTrusted() {
        String ip = ClientIpResolver.resolve(PUBLIC_PEER, REAL_CLIENT, false);

        assertThat(ip).isEqualTo(PUBLIC_PEER);
    }

    @Test
    void shouldTrustOnlyTheLastForwardedAddress() {
        String ip = ClientIpResolver.resolve(NGINX_PEER, "1.2.3.4, " + REAL_CLIENT, true);

        assertThat(ip).isEqualTo(REAL_CLIENT);
    }

    @ParameterizedTest
    @ValueSource(strings = {"172.16.0.1", "172.31.255.255"})
    void shouldTreatEdgesOfPrivateRangeAsProxies(String proxy) {
        assertThat(ClientIpResolver.resolve(proxy, REAL_CLIENT, true)).isEqualTo(REAL_CLIENT);
    }

    @ParameterizedTest
    @ValueSource(strings = {"172.15.255.255", "172.32.0.1", PUBLIC_PEER})
    void shouldNotTreatAddressesOutsidePrivateRangesAsProxies(String peer) {
        assertThat(ClientIpResolver.resolve(peer, "1.2.3.4", true)).isEqualTo(peer);
    }

    @Test
    void shouldNormalizeIpv6Address() {
        assertThat(ClientIpResolver.resolve("2001:db8::7", null, false)).isEqualTo("2001:db8:0:0:0:0:0:7");
    }

    @Test
    void shouldUnwrapIpv4MappedAddress() {
        assertThat(ClientIpResolver.resolve("::ffff:203.0.113.7", null, false)).isEqualTo(PUBLIC_PEER);
    }

    @Test
    void shouldKeepConnectionAddressWhenHeaderIsMissingOrBlank() {
        assertThat(ClientIpResolver.resolve(NGINX_PEER, null, true)).isEqualTo(NGINX_PEER);
        assertThat(ClientIpResolver.resolve(NGINX_PEER, "   ", true)).isEqualTo(NGINX_PEER);
    }

    @Test
    void shouldIgnoreForwardedHeaderFromPublicAddress() {
        assertThat(ClientIpResolver.resolve(PUBLIC_PEER, REAL_CLIENT, true)).isEqualTo(PUBLIC_PEER);
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "app.example.com", "010.0.0.1", "256.1.1.1", "1.2.3"})
    void shouldReturnNullForInvalidAddress(String peer) {
        assertThat(ClientIpResolver.resolve(peer, REAL_CLIENT, true)).isNull();
    }
}
