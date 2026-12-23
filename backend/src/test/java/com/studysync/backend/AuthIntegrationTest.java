package com.studysync.backend;

import static org.springframework.http.HttpMethod.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;

class AuthIntegrationTest extends IntegrationTestBase {

    @Test
    void registerLoginAndReadProfile() throws Exception {
        String email = unique() + "@test.local";
        register(email);
        String token = read(call(POST, "/api/auth/login", null,
                "{\"email\":\"%s\",\"password\":\"password123\"}".formatted(email))
                .andExpect(status().isOk()), "$.accessToken");
        call(GET, "/api/auth/me", token, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void rejectsDuplicateEmailWrongPasswordAndBadInput() throws Exception {
        String email = unique() + "@test.local";
        register(email);
        call(POST, "/api/auth/register", null,
                "{\"fullName\":\"A\",\"email\":\"%s\",\"password\":\"password123\"}".formatted(email.toUpperCase()))
                .andExpect(status().isConflict());
        call(POST, "/api/auth/login", null, "{\"email\":\"%s\",\"password\":\"wrong-pass\"}".formatted(email))
                .andExpect(status().isUnauthorized());
        call(POST, "/api/auth/register", null, "{\"fullName\":\"\",\"email\":\"x\",\"password\":\"1\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.email").exists());
    }

    @Test
    void protectsEndpoints() throws Exception {
        call(GET, "/api/dashboard", null, null).andExpect(status().isUnauthorized());
        call(GET, "/api/dashboard", "not-a-token", null).andExpect(status().isUnauthorized());
        call(POST, "/api/branches", student(), "{\"name\":\"X\",\"code\":\"X\"}")
                .andExpect(status().isForbidden());
    }

    @Test
    void userCannotChangeOwnRole() throws Exception {
        call(PATCH, "/api/users/me", student(), "{\"fullName\":\"New\",\"role\":\"ADMIN\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("STUDENT"));
    }
}
