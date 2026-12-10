package com.nemouw.common.exception;

/**
 * The catalog of every error the API can return: one place that owns the code string, the HTTP status
 * and the default message. The constant name IS the code sent to clients, so renaming a constant
 * changes the API contract.
 */
public enum ErrorCode {
    // 400
    BAD_REQUEST(400, "Bad request"),
    MALFORMED_JSON(400, "Request body is not valid JSON"),
    INVALID_OR_EXPIRED_TOKEN(400, "The code is invalid or has expired"),

    // 401
    UNAUTHENTICATED(401, "Authentication required"),
    INVALID_TOKEN(401, "Invalid or expired access token"),
    INVALID_CREDENTIALS(401, "Invalid email or password"),

    // 403
    FORBIDDEN(403, "You do not have permission to perform this action"),
    ACCOUNT_NOT_VERIFIED(403, "Your account is not verified yet. Please verify your email to log in."),
    ACCOUNT_SUSPENDED(403, "This account has been suspended for violating our terms of service. "
            + "Please contact support if you believe this is a mistake."),
    ONBOARDING_REQUIRED(403, "Complete onboarding first"),

    // 404
    NOT_FOUND(404, "Resource not found"),
    SPECIALIST_NOT_FOUND(404, "Specialist not found, complete onboarding first"),

    // 409
    EMAIL_TAKEN(409, "Email is already registered"),
    ISO_CODE_TAKEN(409, "A country with this ISO code already exists"),
    COUNTRY_IN_USE(409, "The country is still in use and cannot be deleted"),
    SPECIALTY_CODE_TAKEN(409, "A specialty with this code already exists"),
    CONDITION_CODE_TAKEN(409, "A condition with this code already exists"),
    CONDITION_IN_USE(409, "The condition is still in use and cannot be deleted"),
    SYNDICATE_EXISTS(409, "A syndicate for this specialty and country already exists"),
    OWNER_CANNOT_BE_REMOVED(409, "The syndicate owner cannot be removed"),
    ALREADY_OWNER(409, "This staff member is already the owner"),
    ACCOUNT_ALREADY_ACTIVE(409, "This account is already active, so its email cannot be changed"),
    USERNAME_TAKEN(409, "Username is already taken"),
    MEMBER_NUMBER_TAKEN(409, "This member number is already registered with the syndicate"),
    PROFILE_ALREADY_EXISTS(409, "A specialist profile already exists for this account"),
    SYNDICATE_LOCKED(409, "The syndicate cannot be changed after verification"),
    MEMBER_NUMBER_LOCKED(409, "The member number cannot be changed after verification"),
    LOCATION_ALREADY_EXISTS(409, "This location is already saved"),
    PRIMARY_LOCATION_REQUIRED(409, "A primary location is required, make another location primary first"),
    CREDENTIAL_VERIFIED(409, "A verified credential cannot be changed, withdraw it and submit a new one"),
    INVALID_TARGET(409, "Target account cannot be changed through this endpoint"),
    ACCOUNT_DELETED(409, "The account is deleted and awaiting purge"),
    ACCOUNT_NOT_REVIEWABLE(409, "The account is suspended or deleted, so it cannot be reviewed"),

    // 413
    FILE_TOO_LARGE(413, "The file exceeds the allowed size"),
    PAYLOAD_TOO_LARGE(413, "The request body exceeds the allowed size"),

    // 415
    UNSUPPORTED_FILE_TYPE(415, "File type not allowed"),

    // 422
    VALIDATION_ERROR(422, "Validation failed"),

    // 429
    TOO_MANY_REQUESTS(429, "Too many requests"),

    // 500
    INTERNAL_ERROR(500, "Something went wrong"),

    // 503
    MEDIA_BUSY(503, "Try again shortly");

    private final int status;
    private final String defaultMessage;

    ErrorCode(int status, String defaultMessage) {
        this.status = status;
        this.defaultMessage = defaultMessage;
    }

    public int status() {
        return status;
    }

    String defaultMessage() {
        return defaultMessage;
    }
}