package com.studysync.backend.academic.subject;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserSubjectRepository extends JpaRepository<UserSubject, UUID> {
    boolean existsByUserIdAndSubjectId(UUID userId, UUID subjectId);
    boolean existsBySubjectId(UUID subjectId);
    long countByUserId(UUID userId);
    long deleteByUserIdAndSubjectId(UUID userId, UUID subjectId);
}
