package com.studysync.backend.studyplan.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateStudyPlanRequest(
        @NotBlank @Size(max = 200) String title,
        @NotNull LocalDate startDate,
        @NotNull @FutureOrPresent LocalDate endDate) {
}
