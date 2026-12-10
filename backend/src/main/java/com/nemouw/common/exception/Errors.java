package com.nemouw.common.exception;

import java.util.List;

/**
 * Named factories for the errors services and filters raise, so call sites read
 * {@code throw Errors.emailTaken()}. Codes, statuses and messages live in {@link ErrorCode}.
 */
public final class Errors {
    private Errors() {
    }

    // ---- User Auth ----
    public static ApiException invalidCredentials() {
        return new ApiException(ErrorCode.INVALID_CREDENTIALS);
    }

    public static ApiException invalidOrExpiredCode() {
        return new ApiException(ErrorCode.INVALID_OR_EXPIRED_TOKEN);
    }

    public static ApiException emailTaken() {
        return new ApiException(ErrorCode.EMAIL_TAKEN);
    }

    public static ApiException accountNotVerified() {
        return new ApiException(ErrorCode.ACCOUNT_NOT_VERIFIED);
    }

    public static ApiException accountSuspended() {
        return new ApiException(ErrorCode.ACCOUNT_SUSPENDED);
    }

    public static ApiException accountDeleted() {
        return new ApiException(ErrorCode.ACCOUNT_DELETED);
    }

    public static ApiException accountNotReviewable() {
        return new ApiException(ErrorCode.ACCOUNT_NOT_REVIEWABLE);
    }

    public static ApiException invalidRefreshToken() {
        return new ApiException(ErrorCode.INVALID_TOKEN, "Invalid or expired refresh token");
    }

    // ---- Account management ----
    public static ApiException cannotSuspendTarget() {
        return new ApiException(ErrorCode.INVALID_TARGET, "Target account cannot be suspended through this endpoint");
    }

    public static ApiException cannotUnsuspendTarget() {
        return new ApiException(ErrorCode.INVALID_TARGET, "Target account cannot be unsuspended through this endpoint");
    }

    public static ApiException cannotSuspendPending() {
        return new ApiException(ErrorCode.INVALID_TARGET, "A pending account cannot be suspended");
    }

    public static ApiException cannotSuspendSelf() {
        return new ApiException(ErrorCode.INVALID_TARGET, "You cannot suspend your own account");
    }

    // ---- Request ----
    static ApiException malformedJson(String message) {
        return new ApiException(ErrorCode.MALFORMED_JSON, message);
    }

    public static TooManyRequestsException tooManyRequests(int retryAfterSeconds) {
        return new TooManyRequestsException(retryAfterSeconds);
    }

    public static ApiException payloadTooLarge() {
        return new ApiException(ErrorCode.PAYLOAD_TOO_LARGE);
    }

    // ---- Security / middleware ----
    public static ApiException missingAccessToken() {
        return new ApiException(ErrorCode.UNAUTHENTICATED);
    }

    public static ApiException invalidAccessToken() {
        return new ApiException(ErrorCode.INVALID_TOKEN);
    }

    public static ApiException forbidden() {
        return new ApiException(ErrorCode.FORBIDDEN);
    }

    // ---- Specialist ----
    public static ApiException onboardingRequired() {
        return new ApiException(ErrorCode.ONBOARDING_REQUIRED);
    }

    public static ApiException specialistNotFound() {
        return new ApiException(ErrorCode.SPECIALIST_NOT_FOUND);
    }

    public static ApiException locationAlreadyExists() {
        return new ApiException(ErrorCode.LOCATION_ALREADY_EXISTS);
    }

    public static ApiException primaryLocationRequired() {
        return new ApiException(ErrorCode.PRIMARY_LOCATION_REQUIRED);
    }

    // ---- Specialist Credentials ----
    public static ApiException credentialVerified() {
        return new ApiException(ErrorCode.CREDENTIAL_VERIFIED);
    }

    // ---- Media ----
    public static ApiException fileTooLarge() {
        return new ApiException(ErrorCode.FILE_TOO_LARGE);
    }

    public static ApiException unsupportedFileType() {
        return new ApiException(ErrorCode.UNSUPPORTED_FILE_TYPE);
    }

    public static RetryAfterException mediaBusy(int retryAfterSeconds) {
        return new RetryAfterException(ErrorCode.MEDIA_BUSY, retryAfterSeconds);
    }

    // ---- Validation ----
    public static ValidationException invalidField(String field, String message) {
        return new ValidationException(List.of(FieldErrors.invalidFormat(field, message)));
    }
}