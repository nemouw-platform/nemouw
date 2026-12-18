package com.nemouw.common.query;

/** A validated list request: the resource's own filter plus pagination. */
public record ListQuery<F>(F filter, Pagination pagination) {
}