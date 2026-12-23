package com.studysync.backend.academic.subject;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_subjects")
public class UserSubject {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "subject_id", nullable = false)
    private UUID subjectId;

    @Column(name = "selected_at", nullable = false)
    private Instant selectedAt;

    protected UserSubject() {
    }

    public UserSubject(UUID userId, UUID subjectId, Instant selectedAt) {
        this.userId = userId;
        this.subjectId = subjectId;
        this.selectedAt = selectedAt;
    }
}
