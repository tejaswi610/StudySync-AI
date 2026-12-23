package com.studysync.backend.studyplan;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudyTaskRepository extends JpaRepository<StudyTask, UUID> {

    String OWNED_ACTIVE = "select t from StudyTask t join StudyPlan p on p.id = t.studyPlanId "
            + "where p.userId = :userId and p.status = :planStatus ";

    List<StudyTask> findByStudyPlanIdOrderByScheduledDateAscTitleAsc(UUID studyPlanId);

    boolean existsByTopicId(UUID topicId);

    @Query("select t from StudyTask t join StudyPlan p on p.id = t.studyPlanId "
            + "where t.id = :taskId and p.userId = :userId")
    Optional<StudyTask> findOwned(@Param("taskId") UUID taskId, @Param("userId") UUID userId);

    @Query(OWNED_ACTIVE + "and t.scheduledDate = :date order by t.title")
    List<StudyTask> findForDate(@Param("userId") UUID userId, @Param("planStatus") PlanStatus planStatus,
                                @Param("date") LocalDate date);

    @Query(OWNED_ACTIVE + "and t.scheduledDate > :today and t.status in :open order by t.scheduledDate, t.title")
    List<StudyTask> findUpcoming(@Param("userId") UUID userId, @Param("planStatus") PlanStatus planStatus,
                                 @Param("today") LocalDate today, @Param("open") List<TaskStatus> open,
                                 Pageable pageable);

    @Query(OWNED_ACTIVE + "and t.scheduledDate < :today and t.status in :open order by t.scheduledDate, t.title")
    List<StudyTask> findOverdue(@Param("userId") UUID userId, @Param("planStatus") PlanStatus planStatus,
                                @Param("today") LocalDate today, @Param("open") List<TaskStatus> open,
                                Pageable pageable);

    @Query("select count(t) > 0 from StudyTask t where t.studyPlanId = :planId "
            + "and (t.scheduledDate < :start or t.scheduledDate > :end)")
    boolean existsOutside(@Param("planId") UUID planId, @Param("start") LocalDate start,
                          @Param("end") LocalDate end);

    @Modifying
    @Query("delete from StudyTask t where t.studyPlanId = :planId")
    void deleteByPlan(@Param("planId") UUID planId);
}
