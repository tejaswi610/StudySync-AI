package com.studysync.backend.security;

import com.studysync.backend.user.Role;
import java.util.UUID;

/** The authenticated principal. Holds no credentials. */
public record AuthUser(UUID id, String email, Role role) {
}
