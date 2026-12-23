package com.studysync.backend.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Deliberately has no role or email field. */
public record UpdateUserRequest(@NotBlank @Size(max = 100) String fullName) {
}
