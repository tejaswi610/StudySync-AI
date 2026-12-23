package com.studysync.backend.progress.dto;

import java.math.BigDecimal;

public record ProgressSummaryResponse(long totalTopics, long completedTopics, long inProgressTopics,
                                      long notStartedTopics, BigDecimal averageMastery,
                                      BigDecimal completionPercentage) {
}
