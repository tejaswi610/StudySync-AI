package com.studysync.backend.progress.dto;

import com.studysync.backend.progress.ProgressStatus;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;

public record UpdateProgressRequest(
        @NotNull ProgressStatus status,
        @NotNull @DecimalMin("0") @DecimalMax("100") @Digits(integer = 3, fraction = 2) BigDecimal masteryScore,
        Instant nextReviewAt) {
}
