package com.studysync.backend.progress;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "topic_progress")
public class TopicProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "topic_id", nullable = false)
    private UUID topicId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProgressStatus status = ProgressStatus.NOT_STARTED;

    @Column(name = "mastery_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal masteryScore = BigDecimal.ZERO;

    @Column(name = "last_studied_at")
    private Instant lastStudiedAt;

    @Column(name = "next_review_at")
    private Instant nextReviewAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected TopicProgress() {
    }

    public TopicProgress(UUID userId, UUID topicId, Instant now) {
        this.userId = userId;
        this.topicId = topicId;
        this.updatedAt = now;
    }

    public UUID getTopicId() { return topicId; }
    public ProgressStatus getStatus() { return status; }
    public BigDecimal getMasteryScore() { return masteryScore; }
    public Instant getLastStudiedAt() { return lastStudiedAt; }
    public Instant getNextReviewAt() { return nextReviewAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void update(ProgressStatus status, BigDecimal masteryScore, Instant nextReviewAt, Instant now) {
        this.status = status;
        this.masteryScore = masteryScore;
        this.nextReviewAt = nextReviewAt;
        if (status != ProgressStatus.NOT_STARTED) {
            this.lastStudiedAt = now;
        }
        this.updatedAt = now;
    }
}
