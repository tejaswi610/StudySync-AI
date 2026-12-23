package com.studysync.backend.studyplan;

import com.studysync.backend.security.AuthUser;
import com.studysync.backend.studyplan.dto.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/study-plans")
public class StudyPlanController {

    private final StudyPlanService plans;
    private final StudyTaskService tasks;

    public StudyPlanController(StudyPlanService plans, StudyTaskService tasks) {
        this.plans = plans;
        this.tasks = tasks;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudyPlanResponse create(@AuthenticationPrincipal AuthUser me,
                                    @Valid @RequestBody CreateStudyPlanRequest request) {
        return plans.createStudyPlan(me.id(), request);
    }

    @GetMapping
    public List<StudyPlanResponse> all(@AuthenticationPrincipal AuthUser me) {
        return plans.getMyStudyPlans(me.id());
    }

    @GetMapping("/{id}")
    public StudyPlanResponse one(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id) {
        return plans.getStudyPlanById(me.id(), id);
    }

    @PutMapping("/{id}")
    public StudyPlanResponse update(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id,
                                    @Valid @RequestBody UpdateStudyPlanRequest request) {
        return plans.updateStudyPlan(me.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id) {
        plans.deleteStudyPlan(me.id(), id);
    }

    @PatchMapping("/{id}/status")
    public StudyPlanResponse status(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id,
                                    @Valid @RequestBody PlanStatusRequest request) {
        return plans.updateStudyPlanStatus(me.id(), id, request.status());
    }

    @PostMapping("/{planId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public StudyTaskResponse createTask(@AuthenticationPrincipal AuthUser me, @PathVariable("planId") UUID planId,
                                        @Valid @RequestBody CreateStudyTaskRequest request) {
        return tasks.createTask(me.id(), planId, request);
    }

    @GetMapping("/{planId}/tasks")
    public List<StudyTaskResponse> tasks(@AuthenticationPrincipal AuthUser me, @PathVariable("planId") UUID planId) {
        return tasks.getTasksByPlan(me.id(), planId);
    }
}
