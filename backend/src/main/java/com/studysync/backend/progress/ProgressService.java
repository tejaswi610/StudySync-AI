package com.studysync.backend.progress;

import com.studysync.backend.academic.subject.UserSubjectRepository;
import com.studysync.backend.academic.topic.Topic;
import com.studysync.backend.academic.topic.TopicRepository;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.common.exception.UnauthorizedAccessException;
import com.studysync.backend.progress.dto.ProgressResponse;
import com.studysync.backend.progress.dto.ProgressSummaryResponse;
import com.studysync.backend.progress.dto.UpdateProgressRequest;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProgressService {

    private static final int LIST_LIMIT = 100;

    private final TopicProgressRepository progress;
    private final TopicRepository topics;
    private final UserSubjectRepository selections;
    private final Clock clock;
    private final BigDecimal weakThreshold;

    public ProgressService(TopicProgressRepository progress, TopicRepository topics,
                           UserSubjectRepository selections, Clock clock,
                           @Value("${app.progress.weak-threshold}") BigDecimal weakThreshold) {
        this.progress = progress;
        this.topics = topics;
        this.selections = selections;
        this.clock = clock;
        this.weakThreshold = weakThreshold;
    }

    public Page<ProgressResponse> getMyProgress(UUID userId, Pageable pageable) {
        return progress.findSelected(userId, pageable);
    }

    public ProgressResponse getProgressByTopic(UUID userId, UUID topicId) {
        Topic topic = selectedTopic(userId, topicId);
        TopicProgress row = progress.findByUserIdAndTopicId(userId, topicId)
                .orElseGet(() -> new TopicProgress(userId, topicId, clock.instant()));
        return toResponse(topic, row);
    }

    @Transactional
    public ProgressResponse updateProgress(UUID userId, UUID topicId, UpdateProgressRequest request) {
        Topic topic = selectedTopic(userId, topicId);
        TopicProgress row = row(userId, topicId);
        row.update(request.status(), request.masteryScore(), request.nextReviewAt(), clock.instant());
        return toResponse(topic, progress.save(row));
    }

    @Transactional
    public ProgressResponse markTopicCompleted(UUID userId, UUID topicId) {
        Topic topic = selectedTopic(userId, topicId);
        TopicProgress row = row(userId, topicId);
        row.update(ProgressStatus.COMPLETED, row.getMasteryScore(), row.getNextReviewAt(), clock.instant());
        return toResponse(topic, progress.save(row));
    }

    public List<ProgressResponse> getWeakTopics(UUID userId) {
        return weakTopics(userId, LIST_LIMIT);
    }

    public List<ProgressResponse> getTopicsDueForRevision(UUID userId) {
        return dueTopics(userId, LIST_LIMIT);
    }

    public List<ProgressResponse> weakTopics(UUID userId, int limit) {
        return progress.findWeak(userId, ProgressStatus.NOT_STARTED, weakThreshold, PageRequest.of(0, limit));
    }

    public List<ProgressResponse> dueTopics(UUID userId, int limit) {
        return progress.findDue(userId, clock.instant(), PageRequest.of(0, limit));
    }

    public ProgressSummaryResponse getProgressSummary(UUID userId) {
        ProgressCounts c = progress.count(userId, ProgressStatus.COMPLETED, ProgressStatus.IN_PROGRESS);
        long total = c.total() == null ? 0 : c.total();
        long completed = c.completed() == null ? 0 : c.completed();
        long inProgress = c.inProgress() == null ? 0 : c.inProgress();
        double average = c.averageMastery() == null ? 0 : c.averageMastery();
        double percentage = total == 0 ? 0 : completed * 100.0 / total;
        return new ProgressSummaryResponse(total, completed, inProgress, total - completed - inProgress,
                scaled(average), scaled(percentage));
    }

    private static BigDecimal scaled(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP);
    }

    private TopicProgress row(UUID userId, UUID topicId) {
        return progress.findByUserIdAndTopicId(userId, topicId)
                .orElseGet(() -> new TopicProgress(userId, topicId, clock.instant()));
    }

    private Topic selectedTopic(UUID userId, UUID topicId) {
        Topic topic = topics.findById(topicId)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found"));
        if (!selections.existsByUserIdAndSubjectId(userId, topic.getSubjectId())) {
            throw new UnauthorizedAccessException("Select the subject before tracking its topics");
        }
        return topic;
    }

    private static ProgressResponse toResponse(Topic t, TopicProgress p) {
        return new ProgressResponse(t.getId(), t.getTitle(), t.getSubjectId(), p.getStatus(),
                p.getMasteryScore(), p.getLastStudiedAt(), p.getNextReviewAt(), p.getUpdatedAt());
    }
}
