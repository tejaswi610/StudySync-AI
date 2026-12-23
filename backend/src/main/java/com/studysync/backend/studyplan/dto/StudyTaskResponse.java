package com.studysync.backend.studyplan.dto;

import com.studysync.backend.studyplan.StudyTask;
import com.studysync.backend.studyplan.TaskStatus;
import java.time.LocalDate;
import java.util.UUID;

public record StudyTaskResponse(UUID id, UUID studyPlanId, UUID topicId, String title, String description,
                                LocalDate scheduledDate, int estimatedMinutes, TaskStatus status) {

    public static StudyTaskResponse from(StudyTask t) {
        return new StudyTaskResponse(t.getId(), t.getStudyPlanId(), t.getTopicId(), t.getTitle(),
                t.getDescription(), t.getScheduledDate(), t.getEstimatedMinutes(), t.getStatus());
    }
}
