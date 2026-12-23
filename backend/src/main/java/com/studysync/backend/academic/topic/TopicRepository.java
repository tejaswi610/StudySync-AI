package com.studysync.backend.academic.topic;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TopicRepository extends JpaRepository<Topic, UUID> {
    List<Topic> findBySubjectIdOrderBySequenceNumber(UUID subjectId);
    boolean existsBySubjectId(UUID subjectId);
    boolean existsBySubjectIdAndSequenceNumber(UUID subjectId, int sequenceNumber);
    boolean existsBySubjectIdAndSequenceNumberAndIdNot(UUID subjectId, int sequenceNumber, UUID id);
}
