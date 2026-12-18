package com.nemouw.common.query;

/** A validated page request. */
public record Pagination(int page, int pageSize) {
    public int offset() {
        return (page - 1) * pageSize;
    }
}
