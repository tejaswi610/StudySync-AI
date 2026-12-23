package com.studysync.backend.studyplan;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudyPlanRepository extends JpaRepository<StudyPlan, UUID> {
    Optional<StudyPlan> findByIdAndUserId(UUID id, UUID userId);
    List<StudyPlan> findByUserIdOrderByStartDateDesc(UUID userId);
}
