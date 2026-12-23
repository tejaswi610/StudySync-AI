package com.studysync.backend.user.dto;

import com.studysync.backend.user.Role;
import com.studysync.backend.user.User;
import java.time.Instant;
import java.util.UUID;

public record UserResponse(UUID id, String fullName, String email, Role role, Instant createdAt) {

    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getRole(), u.getCreatedAt());
    }
}
