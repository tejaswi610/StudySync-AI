package com.studysync.backend.studyplan;

import com.studysync.backend.common.exception.BadRequestException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.studyplan.dto.CreateStudyPlanRequest;
import com.studysync.backend.studyplan.dto.StudyPlanResponse;
import com.studysync.backend.studyplan.dto.UpdateStudyPlanRequest;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StudyPlanService {

    private final StudyPlanRepository plans;
    private final StudyTaskRepository tasks;
    private final Clock clock;

    public StudyPlanService(StudyPlanRepository plans, StudyTaskRepository tasks, Clock clock) {
        this.plans = plans;
        this.tasks = tasks;
        this.clock = clock;
    }

    @Transactional
    public StudyPlanResponse createStudyPlan(UUID userId, CreateStudyPlanRequest r) {
        checkRange(r.startDate(), r.endDate());
        return StudyPlanResponse.from(plans.save(
                new StudyPlan(userId, r.title().trim(), r.startDate(), r.endDate(), clock.instant())));
    }

    public List<StudyPlanResponse> getMyStudyPlans(UUID userId) {
        return plans.findByUserIdOrderByStartDateDesc(userId).stream().map(StudyPlanResponse::from).toList();
    }

    public StudyPlanResponse getStudyPlanById(UUID userId, UUID planId) {
        return StudyPlanResponse.from(owned(userId, planId));
    }

    @Transactional
    public StudyPlanResponse updateStudyPlan(UUID userId, UUID planId, UpdateStudyPlanRequest r) {
        StudyPlan plan = owned(userId, planId);
        checkRange(r.startDate(), r.endDate());
        if (tasks.existsOutside(planId, r.startDate(), r.endDate())) {
            throw new BadRequestException("Some tasks would fall outside the new date range");
        }
        plan.update(r.title().trim(), r.startDate(), r.endDate());
        return StudyPlanResponse.from(plan);
    }

    @Transactional
    public void deleteStudyPlan(UUID userId, UUID planId) {
        StudyPlan plan = owned(userId, planId);
        tasks.deleteByPlan(planId);
        plans.delete(plan);
    }

    @Transactional
    public StudyPlanResponse updateStudyPlanStatus(UUID userId, UUID planId, PlanStatus status) {
        StudyPlan plan = owned(userId, planId);
        plan.setStatus(status);
        return StudyPlanResponse.from(plan);
    }

    private StudyPlan owned(UUID userId, UUID planId) {
        return plans.findByIdAndUserId(planId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Study plan not found"));
    }

    private static void checkRange(LocalDate start, LocalDate end) {
        if (end.isBefore(start)) {
            throw new BadRequestException("endDate must not be before startDate");
        }
    }
}
