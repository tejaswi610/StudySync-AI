package com.studysync.backend.academic.topic.dto;

import com.studysync.backend.academic.topic.Topic;
import java.util.UUID;

public record TopicResponse(UUID id, UUID subjectId, String title, String description, int sequenceNumber) {

    public static TopicResponse from(Topic t) {
        return new TopicResponse(t.getId(), t.getSubjectId(), t.getTitle(), t.getDescription(),
                t.getSequenceNumber());
    }
}
