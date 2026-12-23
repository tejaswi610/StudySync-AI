package com.studysync.backend.studyplan.dto;

import com.studysync.backend.studyplan.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record TaskStatusRequest(@NotNull TaskStatus status) {
}
