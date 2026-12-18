package com.nemouw.security;

public enum RateLimitPolicy {
    SHIELD,
    LOGIN,
    CODE_VERIFY,
    CODE_SEND,
    SEARCH,
    EVENTS
}