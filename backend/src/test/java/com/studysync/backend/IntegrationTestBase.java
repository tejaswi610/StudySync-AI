package com.studysync.backend;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
abstract class IntegrationTestBase {

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;

    /** Refuses to start against anything but a dedicated test database. */
    @DynamicPropertySource
    static void guard(DynamicPropertyRegistry registry) {
        String url = System.getenv().getOrDefault("TEST_DB_URL",
                "jdbc:postgresql://localhost:5432/studysync_ai_test");
        if (!url.split("\\?")[0].endsWith("_test")) {
            throw new IllegalStateException("TEST_DB_URL must point to a database ending in _test");
        }
        registry.add("spring.datasource.url", () -> url);
    }

    ResultActions call(HttpMethod method, String path, String token, String json) throws Exception {
        MockHttpServletRequestBuilder builder = request(method, path);
        if (token != null) {
            builder.header("Authorization", "Bearer " + token);
        }
        if (json != null) {
            builder.contentType(MediaType.APPLICATION_JSON).content(json);
        }
        return mvc.perform(builder);
    }

    String read(ResultActions result, String path) throws Exception {
        Object value = JsonPath.read(result.andReturn().getResponse().getContentAsString(), path);
        return String.valueOf(value);
    }

    static String unique() {
        return UUID.randomUUID().toString().substring(0, 8);
    }

    String register(String email) throws Exception {
        String body = """
                {"fullName":"Test User","email":"%s","password":"password123"}""".formatted(email);
        return read(call(HttpMethod.POST, "/api/auth/register", null, body), "$.accessToken");
    }

    String student() throws Exception {
        return register(unique() + "@test.local");
    }

    String admin() throws Exception {
        String email = unique() + "@admin.local";
        String token = register(email);
        jdbc.update("update users set role = 'ADMIN' where email = ?", email);
        return token;
    }

    record Academic(String branchId, String subjectId, String topicId) {
    }

    Academic academic(String admin) throws Exception {
        String key = unique();
        String branch = read(call(HttpMethod.POST, "/api/branches", admin,
                "{\"name\":\"Branch %s\",\"code\":\"B%s\"}".formatted(key, key)), "$.id");
        String subject = read(call(HttpMethod.POST, "/api/subjects", admin,
                "{\"branchId\":\"%s\",\"name\":\"Subject\",\"code\":\"S%s\"}".formatted(branch, key)), "$.id");
        String topic = read(call(HttpMethod.POST, "/api/subjects/" + subject + "/topics", admin,
                "{\"title\":\"Topic 1\",\"sequenceNumber\":1}"), "$.id");
        return new Academic(branch, subject, topic);
    }
}
