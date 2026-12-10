package com.nemouw.specialist.analytics;

import com.nemouw.common.config.AppProperties;
import com.nemouw.common.util.HmacSha256;
import org.springframework.stereotype.Component;

/** Visitor ids are never stored raw, only as a keyed hash. */
@Component
class VisitorHasher {
    private final HmacSha256 hmac;

    VisitorHasher(AppProperties props) {
        this.hmac = new HmacSha256(props.security().analyticsHashSecret());
    }

    String hash(String visitorId) {
        return hmac.hex("visitor:" + visitorId);
    }
}