package com.studysync.backend.progress;

import com.studysync.backend.progress.dto.ProgressResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TopicProgressRepository extends JpaRepository<TopicProgress, UUID> {

    /** One user's progress, limited to subjects they currently have selected. */
    String SELECTED = """
            from TopicProgress p
            join Topic t on t.id = p.topicId
            join UserSubject u on u.subjectId = t.subjectId and u.userId = p.userId
            where p.userId = :userId
            """;

    String PROJECTION = "select new com.studysync.backend.progress.dto.ProgressResponse("
            + "t.id, t.title, t.subjectId, p.status, p.masteryScore, "
            + "p.lastStudiedAt, p.nextReviewAt, p.updatedAt) ";

    Optional<TopicProgress> findByUserIdAndTopicId(UUID userId, UUID topicId);

    @Query(value = PROJECTION + SELECTED + " order by t.title, t.id", countQuery = "select count(p) " + SELECTED)
    Page<ProgressResponse> findSelected(@Param("userId") UUID userId, Pageable pageable);

    @Query(PROJECTION + SELECTED + " and p.status <> :excluded and p.masteryScore < :threshold "
            + "order by p.masteryScore, t.title")
    List<ProgressResponse> findWeak(@Param("userId") UUID userId, @Param("excluded") ProgressStatus excluded,
                                    @Param("threshold") BigDecimal threshold, Pageable pageable);

    @Query(PROJECTION + SELECTED + " and p.nextReviewAt <= :now order by p.nextReviewAt")
    List<ProgressResponse> findDue(@Param("userId") UUID userId, @Param("now") Instant now, Pageable pageable);

    @Query("""
            select new com.studysync.backend.progress.ProgressCounts(
                count(t.id),
                sum(case when p.status = :completed then 1L else 0L end),
                sum(case when p.status = :inProgress then 1L else 0L end),
                avg(coalesce(p.masteryScore, 0)))
            from UserSubject u
            join Topic t on t.subjectId = u.subjectId
            left join TopicProgress p on p.topicId = t.id and p.userId = u.userId
            where u.userId = :userId
            """)
    ProgressCounts count(@Param("userId") UUID userId, @Param("completed") ProgressStatus completed,
                         @Param("inProgress") ProgressStatus inProgress);

    @Modifying(flushAutomatically = true)
    @Query(value = """
            insert into topic_progress (id, user_id, topic_id, status, mastery_score, updated_at)
            select gen_random_uuid(), :userId, t.id, 'NOT_STARTED', 0, now()
            from topics t where t.subject_id = :subjectId
            on conflict (user_id, topic_id) do nothing
            """, nativeQuery = true)
    void initialiseForSubject(@Param("userId") UUID userId, @Param("subjectId") UUID subjectId);

    @Modifying(flushAutomatically = true)
    @Query(value = """
            insert into topic_progress (id, user_id, topic_id, status, mastery_score, updated_at)
            select gen_random_uuid(), s.user_id, :topicId, 'NOT_STARTED', 0, now()
            from user_subjects s where s.subject_id = :subjectId
            on conflict (user_id, topic_id) do nothing
            """, nativeQuery = true)
    void initialiseForTopic(@Param("topicId") UUID topicId, @Param("subjectId") UUID subjectId);

    @Query("select count(p) > 0 from TopicProgress p where p.topicId = :topicId and "
            + "(p.status <> com.studysync.backend.progress.ProgressStatus.NOT_STARTED or p.masteryScore > 0)")
    boolean existsStartedForTopic(@Param("topicId") UUID topicId);

    @Modifying
    @Query("delete from TopicProgress p where p.topicId = :topicId")
    void deleteByTopicId(@Param("topicId") UUID topicId);
}
