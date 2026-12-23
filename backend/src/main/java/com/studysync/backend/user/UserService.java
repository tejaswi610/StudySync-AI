package com.studysync.backend.user;

import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.common.exception.UnauthorizedAccessException;
import com.studysync.backend.security.AuthUser;
import com.studysync.backend.user.dto.UpdateUserRequest;
import com.studysync.backend.user.dto.UserResponse;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository users;

    public UserService(UserRepository users) {
        this.users = users;
    }

    public UserResponse getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof AuthUser principal)) {
            throw new UnauthorizedAccessException("No authenticated user");
        }
        return getUserById(principal.id());
    }

    public UserResponse getUserById(UUID id) {
        return UserResponse.from(find(id));
    }

    public UserResponse getUserByEmail(String email) {
        return users.findByEmailIgnoreCase(email).map(UserResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public boolean existsByEmail(String email) {
        return users.existsByEmailIgnoreCase(email);
    }

    @Transactional
    public UserResponse updateProfile(UUID userId, UpdateUserRequest request) {
        User user = find(userId);
        user.setFullName(request.fullName().trim());
        return UserResponse.from(user);
    }

    private User find(UUID id) {
        return users.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
