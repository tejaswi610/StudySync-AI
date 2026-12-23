package com.studysync.backend.user;

import com.studysync.backend.security.AuthUser;
import com.studysync.backend.user.dto.UpdateUserRequest;
import com.studysync.backend.user.dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public UserResponse me() {
        return userService.getCurrentUser();
    }

    @PatchMapping
    public UserResponse update(@AuthenticationPrincipal AuthUser me,
                               @Valid @RequestBody UpdateUserRequest request) {
        return userService.updateProfile(me.id(), request);
    }
}
