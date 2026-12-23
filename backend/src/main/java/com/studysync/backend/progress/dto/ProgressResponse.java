package com.studysync.backend.progress.dto;

import com.studysync.backend.progress.ProgressStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ProgressResponse(UUID topicId, String topicTitle, UUID subjectId, ProgressStatus status,
                               BigDecimal masteryScore, Instant lastStudiedAt, Instant nextReviewAt,
                               Instant updatedAt) {
}
