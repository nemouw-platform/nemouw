package com.nemouw.specialist.profile;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UsernamePolicyTest {

    @ParameterizedTest
    @ValueSource(strings = {"dr.amira", "amira_haddad", "sara-khoury", "karim.nassar7"})
    void shouldAllowOrdinaryUsernames(String username) {
        assertThat(UsernamePolicy.isReserved(username)).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = {"apiary", "authors", "administrate", "searching"})
    void shouldAllowNamesThatExtendReservedWord(String username) {
        assertThat(UsernamePolicy.isReserved(username)).isFalse();
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = "   ")
    void shouldTreatNullEmptyAndBlankAsNotReserved(String username) {
        assertThat(UsernamePolicy.isReserved(username)).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = {"api", "login", "specialist", "syndicate", "credentials", "admin"})
    void shouldRejectReservedWords(String username) {
        assertThat(UsernamePolicy.isReserved(username)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"ADMIN", " admin ", "Admin"})
    void shouldIgnoreCaseAndSurroundingSpaces(String username) {
        assertThat(UsernamePolicy.isReserved(username)).isTrue();
    }

    @Test
    void shouldSeeThroughSeparatorsAndLeetSpeak() {
        assertThat(UsernamePolicy.isReserved("4.d-m1n")).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"nemouw", "dr.nemouw", "thenemouw", "NemoUW", "n3m0uw", "ne.mo.uw", "xn3m0uwx"})
    void shouldRejectPlatformNameAnywhere(String username) {
        assertThat(UsernamePolicy.isReserved(username)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"4uth", "r00t"})
    void shouldApplyLeetSpeakFromFourCharacters(String username) {
        assertThat(UsernamePolicy.isReserved(username)).isTrue();
    }

    @Test
    void shouldFailWhenReservedFileIsMissing() {
        assertThatThrownBy(() -> UsernamePolicy.load("/missing-usernames.txt"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("/missing-usernames.txt");
    }
}
