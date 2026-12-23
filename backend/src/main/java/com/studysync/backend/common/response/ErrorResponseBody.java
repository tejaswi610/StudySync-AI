package com.studysync.backend.common.response;

import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;

public record ErrorResponseBody(Instant timestamp, int status, String error, String message,
                                String path, Map<String, String> validationErrors) {

    public static ErrorResponseBody of(HttpStatus status, String message, String path,
                                       Map<String, String> validationErrors) {
        return new ErrorResponseBody(Instant.now(), status.value(), status.getReasonPhrase(),
                message, path, validationErrors);
    }
}
