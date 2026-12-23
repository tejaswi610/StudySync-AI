package com.studysync.backend.auth.dto;

import com.studysync.backend.user.dto.UserResponse;

public record AuthResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {
}
