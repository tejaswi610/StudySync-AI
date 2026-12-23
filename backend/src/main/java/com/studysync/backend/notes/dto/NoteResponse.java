package com.studysync.backend.notes.dto;

import com.studysync.backend.notes.Note;
import java.time.Instant;
import java.util.UUID;

public record NoteResponse(UUID id, UUID topicId, String title, String content,
                           Instant createdAt, Instant updatedAt) {

    public static NoteResponse from(Note n) {
        return new NoteResponse(n.getId(), n.getTopicId(), n.getTitle(), n.getContent(),
                n.getCreatedAt(), n.getUpdatedAt());
    }
}
