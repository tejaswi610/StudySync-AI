package com.studysync.backend.notes;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NoteRepository extends JpaRepository<Note, UUID> {
    Optional<Note> findByIdAndUserId(UUID id, UUID userId);
    Page<Note> findByUserId(UUID userId, Pageable pageable);
    Page<Note> findByUserIdAndTopicId(UUID userId, UUID topicId, Pageable pageable);
    boolean existsByTopicId(UUID topicId);

    @Query("select n from Note n where n.userId = :userId and "
            + "(lower(n.title) like :pattern escape '!' or lower(n.content) like :pattern escape '!')")
    Page<Note> search(@Param("userId") UUID userId, @Param("pattern") String pattern, Pageable pageable);
}
