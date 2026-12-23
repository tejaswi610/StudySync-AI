package com.studysync.backend.studyplan.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.UUID;

public record CreateStudyTaskRequest(
        UUID topicId,
        @NotBlank @Size(max = 200) String title,
        @Size(max = 10000) String description,
        @NotNull LocalDate scheduledDate,
        @NotNull @Positive @Max(1440) Integer estimatedMinutes) {
}
