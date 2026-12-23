package com.studysync.backend.common.exception;

/** Any conflict with current state: duplicates, or deletes blocked by dependent data. */
public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}
