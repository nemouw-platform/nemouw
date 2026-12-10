package com.nemouw.specialist.credential;

import org.springframework.stereotype.Service;

import java.util.UUID;

/** Credential figures other features may read. */
@Service
public class CredentialCounts {
    private final CredentialRepository credentials;

    CredentialCounts(CredentialRepository credentials) {
        this.credentials = credentials;
    }

    public int pendingOf(UUID specialistId) {
        return credentials.countPending(specialistId);
    }
}