package com.studysync.backend.notes;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notes")
public class Note {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "topic_id")
    private UUID topicId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "text")
    private String content;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Note() {
    }

    public Note(UUID userId, UUID topicId, String title, String content, Instant now) {
        this.userId = userId;
        this.createdAt = now;
        update(topicId, title, content, now);
    }

    public void update(UUID topicId, String title, String content, Instant now) {
        this.topicId = topicId;
        this.title = title;
        this.content = content;
        this.updatedAt = now;
    }

    public UUID getId() { return id; }
    public UUID getTopicId() { return topicId; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
