package com.studysync.backend.academic.topic;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "topics")
public class Topic {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "subject_id", nullable = false)
    private UUID subjectId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "text")
    private String description;

    @Column(name = "sequence_number", nullable = false)
    private int sequenceNumber;

    protected Topic() {
    }

    public Topic(UUID subjectId, String title, String description, int sequenceNumber) {
        this.subjectId = subjectId;
        this.title = title;
        this.description = description;
        this.sequenceNumber = sequenceNumber;
    }

    public UUID getId() { return id; }
    public UUID getSubjectId() { return subjectId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public int getSequenceNumber() { return sequenceNumber; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setSequenceNumber(int sequenceNumber) { this.sequenceNumber = sequenceNumber; }
}
