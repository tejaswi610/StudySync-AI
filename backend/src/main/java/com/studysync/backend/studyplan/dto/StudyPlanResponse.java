package com.studysync.backend.studyplan.dto;

import com.studysync.backend.studyplan.PlanStatus;
import com.studysync.backend.studyplan.StudyPlan;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record StudyPlanResponse(UUID id, String title, LocalDate startDate, LocalDate endDate,
                                PlanStatus status, Instant createdAt) {

    public static StudyPlanResponse from(StudyPlan p) {
        return new StudyPlanResponse(p.getId(), p.getTitle(), p.getStartDate(), p.getEndDate(),
                p.getStatus(), p.getCreatedAt());
    }
}
