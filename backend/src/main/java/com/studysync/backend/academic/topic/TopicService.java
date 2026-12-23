package com.studysync.backend.academic.topic;

import com.studysync.backend.academic.subject.SubjectRepository;
import com.studysync.backend.academic.topic.dto.CreateTopicRequest;
import com.studysync.backend.academic.topic.dto.TopicResponse;
import com.studysync.backend.academic.topic.dto.UpdateTopicRequest;
import com.studysync.backend.common.exception.BadRequestException;
import com.studysync.backend.common.exception.DuplicateResourceException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.notes.NoteRepository;
import com.studysync.backend.progress.TopicProgressRepository;
import com.studysync.backend.studyplan.StudyTaskRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TopicService {

    private final TopicRepository topics;
    private final SubjectRepository subjects;
    private final TopicProgressRepository progress;
    private final NoteRepository notes;
    private final StudyTaskRepository tasks;

    public TopicService(TopicRepository topics, SubjectRepository subjects, TopicProgressRepository progress,
                        NoteRepository notes, StudyTaskRepository tasks) {
        this.topics = topics;
        this.subjects = subjects;
        this.progress = progress;
        this.notes = notes;
        this.tasks = tasks;
    }

    @Transactional
    public TopicResponse createTopic(UUID subjectId, CreateTopicRequest request) {
        requireSubject(subjectId);
        if (topics.existsBySubjectIdAndSequenceNumber(subjectId, request.sequenceNumber())) {
            throw new DuplicateResourceException("Sequence number is already used in this subject");
        }
        Topic topic = topics.saveAndFlush(new Topic(subjectId, request.title().trim(),
                request.description(), request.sequenceNumber()));
        progress.initialiseForTopic(topic.getId(), subjectId);
        return TopicResponse.from(topic);
    }

    public List<TopicResponse> getAllTopics(UUID subjectId) {
        requireSubject(subjectId);
        return topics.findBySubjectIdOrderBySequenceNumber(subjectId).stream().map(TopicResponse::from).toList();
    }

    public TopicResponse getTopicById(UUID id) {
        return TopicResponse.from(find(id));
    }

    @Transactional
    public TopicResponse updateTopic(UUID id, UpdateTopicRequest request) {
        Topic topic = find(id);
        if (topics.existsBySubjectIdAndSequenceNumberAndIdNot(topic.getSubjectId(), request.sequenceNumber(), id)) {
            throw new DuplicateResourceException("Sequence number is already used in this subject");
        }
        topic.setTitle(request.title().trim());
        topic.setDescription(request.description());
        topic.setSequenceNumber(request.sequenceNumber());
        return TopicResponse.from(topic);
    }

    /** Refuses to delete a topic that any student has worked with. */
    @Transactional
    public void deleteTopic(UUID id) {
        Topic topic = find(id);
        if (notes.existsByTopicId(id) || tasks.existsByTopicId(id) || progress.existsStartedForTopic(id)) {
            throw new DuplicateResourceException("Topic is used by notes, tasks or student progress");
        }
        progress.deleteByTopicId(id);
        topics.delete(topic);
    }

    @Transactional
    public List<TopicResponse> reorderTopics(UUID subjectId, List<UUID> orderedTopicIds) {
        requireSubject(subjectId);
        List<Topic> current = topics.findBySubjectIdOrderBySequenceNumber(subjectId);
        Map<UUID, Topic> byId = current.stream().collect(Collectors.toMap(Topic::getId, Function.identity()));
        if (orderedTopicIds.size() != current.size()
                || !new HashSet<>(orderedTopicIds).equals(byId.keySet())) {
            throw new BadRequestException("Provide every topic of this subject exactly once");
        }
        // Two passes avoid transient collisions on unique (subject_id, sequence_number).
        int offset = current.stream().mapToInt(Topic::getSequenceNumber).max().orElse(0) + current.size();
        int position = 1;
        for (UUID topicId : orderedTopicIds) {
            byId.get(topicId).setSequenceNumber(offset + position++);
        }
        topics.flush();
        position = 1;
        for (UUID topicId : orderedTopicIds) {
            byId.get(topicId).setSequenceNumber(position++);
        }
        topics.flush();
        return orderedTopicIds.stream().map(byId::get).map(TopicResponse::from).toList();
    }

    private Topic find(UUID id) {
        return topics.findById(id).orElseThrow(() -> new ResourceNotFoundException("Topic not found"));
    }

    private void requireSubject(UUID id) {
        if (!subjects.existsById(id)) {
            throw new ResourceNotFoundException("Subject not found");
        }
    }
}
