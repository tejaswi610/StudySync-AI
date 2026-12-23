package com.studysync.backend.studyplan;

import com.studysync.backend.security.AuthUser;
import com.studysync.backend.studyplan.dto.StudyTaskResponse;
import com.studysync.backend.studyplan.dto.TaskStatusRequest;
import com.studysync.backend.studyplan.dto.UpdateStudyTaskRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
public class StudyTaskController {

    private final StudyTaskService service;

    public StudyTaskController(StudyTaskService service) {
        this.service = service;
    }

    @GetMapping("/today")
    public List<StudyTaskResponse> today(@AuthenticationPrincipal AuthUser me) {
        return service.getTodaysTasks(me.id());
    }

    @GetMapping("/upcoming")
    public List<StudyTaskResponse> upcoming(@AuthenticationPrincipal AuthUser me) {
        return service.getUpcomingTasks(me.id());
    }

    @GetMapping("/overdue")
    public List<StudyTaskResponse> overdue(@AuthenticationPrincipal AuthUser me) {
        return service.getOverdueTasks(me.id());
    }

    @GetMapping("/{id}")
    public StudyTaskResponse one(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id) {
        return service.getTaskById(me.id(), id);
    }

    @PutMapping("/{id}")
    public StudyTaskResponse update(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id,
                                    @Valid @RequestBody UpdateStudyTaskRequest request) {
        return service.updateTask(me.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id) {
        service.deleteTask(me.id(), id);
    }

    @PatchMapping("/{id}/status")
    public StudyTaskResponse status(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id,
                                    @Valid @RequestBody TaskStatusRequest request) {
        return service.updateTaskStatus(me.id(), id, request.status());
    }
}
