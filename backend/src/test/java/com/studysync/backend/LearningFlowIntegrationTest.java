package com.studysync.backend;

import static org.springframework.http.HttpMethod.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class LearningFlowIntegrationTest extends IntegrationTestBase {

    @Test
    void academicStructureCanBeReadAndReordered() throws Exception {
        String admin = admin();
        Academic a = academic(admin);
        String second = read(call(POST, "/api/subjects/" + a.subjectId() + "/topics", admin,
                "{\"title\":\"Topic 2\",\"sequenceNumber\":2}"), "$.id");
        call(PUT, "/api/subjects/" + a.subjectId() + "/topics/order", admin,
                "{\"orderedTopicIds\":[\"%s\",\"%s\"]}".formatted(second, a.topicId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(second));
        call(GET, "/api/subjects?size=5", admin, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.content").isArray());
        call(GET, "/api/branches/" + a.branchId() + "/subjects", admin, null)
                .andExpect(jsonPath("$[0].id").value(a.subjectId()));
        call(DELETE, "/api/branches/" + a.branchId(), admin, null).andExpect(status().isConflict());
    }

    @Test
    void selectionProgressAndDashboard() throws Exception {
        String admin = admin();
        Academic a = academic(admin);
        String student = student();
        String progress = "/api/me/progress/" + a.topicId();

        call(PUT, progress, student, "{\"status\":\"IN_PROGRESS\",\"masteryScore\":20}")
                .andExpect(status().isForbidden());
        call(POST, "/api/me/subjects/" + a.subjectId(), student, null).andExpect(status().isCreated());
        call(POST, "/api/me/subjects/" + a.subjectId(), student, null).andExpect(status().isConflict());
        call(PUT, progress, student, "{\"status\":\"IN_PROGRESS\",\"masteryScore\":101}")
                .andExpect(status().isBadRequest());
        call(PUT, progress, student,
                "{\"status\":\"IN_PROGRESS\",\"masteryScore\":20,\"nextReviewAt\":\"2020-01-01T00:00:00Z\"}")
                .andExpect(status().isOk());
        call(GET, "/api/me/progress", student, null).andExpect(jsonPath("$.totalElements").value(1));
        call(GET, "/api/dashboard", student, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTopics").value(1))
                .andExpect(jsonPath("$.inProgressTopics").value(1))
                .andExpect(jsonPath("$.weakTopics[0].topicId").value(a.topicId()))
                .andExpect(jsonPath("$.revisionDue[0].topicId").value(a.topicId()));
        call(PATCH, progress + "/complete", student, null).andExpect(status().isOk());
        call(GET, "/api/me/progress/summary", student, null)
                .andExpect(jsonPath("$.completedTopics").value(1));
    }

    @Test
    void newStudentHasEmptyDashboard() throws Exception {
        call(GET, "/api/dashboard", student(), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTopics").value(0))
                .andExpect(jsonPath("$.completedTopics").value(0));
    }

    @Test
    void studentsCannotReachEachOthersData() throws Exception {
        Academic a = academic(admin());
        String owner = student();
        String other = student();
        String today = LocalDate.now(ZoneId.of("Asia/Kolkata")).toString();

        String note = read(call(POST, "/api/notes", owner, "{\"title\":\"Secret\",\"content\":\"100% mine\"}")
                .andExpect(status().isCreated()), "$.id");
        String plan = read(call(POST, "/api/study-plans", owner,
                "{\"title\":\"Plan\",\"startDate\":\"%s\",\"endDate\":\"%s\"}".formatted(today, today))
                .andExpect(status().isCreated()), "$.id");
        String task = read(call(POST, "/api/study-plans/" + plan + "/tasks", owner,
                "{\"title\":\"Read\",\"scheduledDate\":\"%s\",\"estimatedMinutes\":30}".formatted(today))
                .andExpect(status().isCreated()), "$.id");

        call(GET, "/api/notes/" + note, other, null).andExpect(status().isNotFound());
        call(PUT, "/api/notes/" + note, other, "{\"title\":\"x\",\"content\":\"y\"}")
                .andExpect(status().isNotFound());
        call(DELETE, "/api/notes/" + note, other, null).andExpect(status().isNotFound());
        call(GET, "/api/notes/search?keyword=Secret", other, null).andExpect(jsonPath("$.totalElements").value(0));
        call(GET, "/api/notes/search?keyword=100%", owner, null).andExpect(jsonPath("$.totalElements").value(1));
        call(PATCH, "/api/study-plans/" + plan + "/status", other, "{\"status\":\"PAUSED\"}")
                .andExpect(status().isNotFound());
        call(DELETE, "/api/study-plans/" + plan, other, null).andExpect(status().isNotFound());
        call(PATCH, "/api/tasks/" + task + "/status", other, "{\"status\":\"COMPLETED\"}")
                .andExpect(status().isNotFound());
        call(PUT, "/api/me/progress/" + a.topicId(), other, "{\"status\":\"COMPLETED\",\"masteryScore\":100}")
                .andExpect(status().isForbidden());

        call(GET, "/api/tasks/today", owner, null).andExpect(jsonPath("$[0].id").value(task));
        call(GET, "/api/tasks/today", other, null).andExpect(jsonPath("$").isEmpty());
        call(DELETE, "/api/study-plans/" + plan, owner, null).andExpect(status().isNoContent());
    }
}
