package com.studysync.backend.academic.subject;

import com.studysync.backend.academic.subject.dto.SubjectResponse;
import com.studysync.backend.common.exception.DuplicateResourceException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.progress.TopicProgressRepository;
import java.time.Clock;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StudentSubjectService {

    private final UserSubjectRepository selections;
    private final SubjectRepository subjects;
    private final TopicProgressRepository progress;
    private final Clock clock;

    public StudentSubjectService(UserSubjectRepository selections, SubjectRepository subjects,
                                 TopicProgressRepository progress, Clock clock) {
        this.selections = selections;
        this.subjects = subjects;
        this.progress = progress;
        this.clock = clock;
    }

    @Transactional
    public SubjectResponse selectSubject(UUID userId, UUID subjectId) {
        Subject subject = subjects.findWithBranchById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found"));
        if (isSubjectSelected(userId, subjectId)) {
            throw new DuplicateResourceException("Subject is already selected");
        }
        selections.saveAndFlush(new UserSubject(userId, subjectId, clock.instant()));
        progress.initialiseForSubject(userId, subjectId);
        return SubjectResponse.from(subject);
    }

    /** Progress history is kept, so reselecting restores it. */
    @Transactional
    public void removeSubject(UUID userId, UUID subjectId) {
        if (selections.deleteByUserIdAndSubjectId(userId, subjectId) == 0) {
            throw new ResourceNotFoundException("Subject is not selected");
        }
    }

    public List<SubjectResponse> getMySubjects(UUID userId) {
        return subjects.findSelectedBy(userId).stream().map(SubjectResponse::from).toList();
    }

    public boolean isSubjectSelected(UUID userId, UUID subjectId) {
        return selections.existsByUserIdAndSubjectId(userId, subjectId);
    }
}
