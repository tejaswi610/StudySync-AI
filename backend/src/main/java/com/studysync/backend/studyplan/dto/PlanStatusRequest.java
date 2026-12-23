package com.studysync.backend.studyplan.dto;

import com.studysync.backend.studyplan.PlanStatus;
import jakarta.validation.constraints.NotNull;

public record PlanStatusRequest(@NotNull PlanStatus status) {
}
