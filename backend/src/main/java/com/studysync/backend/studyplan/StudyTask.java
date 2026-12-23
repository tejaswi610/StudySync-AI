package com.studysync.backend.studyplan;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "study_tasks")
public class StudyTask {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "study_plan_id", nullable = false, updatable = false)
    private UUID studyPlanId;

    @Column(name = "topic_id")
    private UUID topicId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "text")
    private String description;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Column(name = "estimated_minutes", nullable = false)
    private int estimatedMinutes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TaskStatus status = TaskStatus.PENDING;

    protected StudyTask() {
    }

    public StudyTask(UUID studyPlanId, UUID topicId, String title, String description,
                     LocalDate scheduledDate, int estimatedMinutes) {
        this.studyPlanId = studyPlanId;
        update(topicId, title, description, scheduledDate, estimatedMinutes);
    }

    public void update(UUID topicId, String title, String description,
                       LocalDate scheduledDate, int estimatedMinutes) {
        this.topicId = topicId;
        this.title = title;
        this.description = description;
        this.scheduledDate = scheduledDate;
        this.estimatedMinutes = estimatedMinutes;
    }

    public void setStatus(TaskStatus status) { this.status = status; }
    public UUID getId() { return id; }
    public UUID getStudyPlanId() { return studyPlanId; }
    public UUID getTopicId() { return topicId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public LocalDate getScheduledDate() { return scheduledDate; }
    public int getEstimatedMinutes() { return estimatedMinutes; }
    public TaskStatus getStatus() { return status; }
}
