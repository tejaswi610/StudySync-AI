package com.studysync.backend.auth;

import com.studysync.backend.auth.dto.AuthResponse;
import com.studysync.backend.auth.dto.LoginRequest;
import com.studysync.backend.auth.dto.RegisterRequest;
import com.studysync.backend.common.exception.BadRequestException;
import com.studysync.backend.common.exception.DuplicateResourceException;
import com.studysync.backend.security.JwtService;
import com.studysync.backend.user.Role;
import com.studysync.backend.user.User;
import com.studysync.backend.user.UserRepository;
import com.studysync.backend.user.dto.UserResponse;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.Locale;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final Clock clock;
    private final String dummyHash;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwtService, Clock clock) {
        this.users = users;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.clock = clock;
        this.dummyHash = encoder.encode("timing-equalisation-only");
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (tooLong(request.password())) {
            throw new BadRequestException("Password must be at most 72 bytes");
        }
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email is already registered");
        }
        User user = users.saveAndFlush(new User(request.fullName().trim(), email,
                encoder.encode(request.password()), Role.STUDENT, clock.instant()));
        return respond(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = users.findByEmailIgnoreCase(request.email().trim()).orElse(null);
        String hash = user == null || user.getPasswordHash() == null ? dummyHash : user.getPasswordHash();
        boolean matches = !tooLong(request.password()) && encoder.matches(request.password(), hash);
        if (!matches || user == null || user.getPasswordHash() == null) {
            throw new BadCredentialsException("Invalid email or password");
        }
        return respond(user);
    }

    private static boolean tooLong(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length > 72;
    }

    private AuthResponse respond(User user) {
        return new AuthResponse(jwtService.createToken(user.getId()), "Bearer",
                jwtService.expiresInSeconds(), UserResponse.from(user));
    }
}
