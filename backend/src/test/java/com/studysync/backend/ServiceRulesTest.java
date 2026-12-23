package com.studysync.backend;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.studysync.backend.academic.subject.StudentSubjectService;
import com.studysync.backend.academic.subject.Subject;
import com.studysync.backend.academic.subject.SubjectRepository;
import com.studysync.backend.academic.subject.UserSubjectRepository;
import com.studysync.backend.common.exception.BadRequestException;
import com.studysync.backend.common.exception.DuplicateResourceException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.notes.NoteRepository;
import com.studysync.backend.notes.NoteService;
import com.studysync.backend.progress.TopicProgressRepository;
import com.studysync.backend.studyplan.StudyPlanRepository;
import com.studysync.backend.studyplan.StudyPlanService;
import com.studysync.backend.studyplan.StudyTaskRepository;
import com.studysync.backend.studyplan.dto.CreateStudyPlanRequest;
import com.studysync.backend.academic.topic.TopicRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class ServiceRulesTest {

    private final UUID userId = UUID.randomUUID();
    private final UUID otherId = UUID.randomUUID();

    @Test
    void duplicateSubjectSelectionIsRejected() {
        var selections = mock(UserSubjectRepository.class);
        var subjects = mock(SubjectRepository.class);
        var progress = mock(TopicProgressRepository.class);
        when(subjects.findWithBranchById(otherId)).thenReturn(Optional.of(mock(Subject.class)));
        when(selections.existsByUserIdAndSubjectId(userId, otherId)).thenReturn(true);
        var service = new StudentSubjectService(selections, subjects, progress, Clock.systemUTC());

        assertThatThrownBy(() -> service.selectSubject(userId, otherId))
                .isInstanceOf(DuplicateResourceException.class);
        verifyNoInteractions(progress);
    }

    @Test
    void noteLookupIsScopedToTheUser() {
        var notes = mock(NoteRepository.class);
        UUID noteId = UUID.randomUUID();
        when(notes.findByIdAndUserId(noteId, userId)).thenReturn(Optional.empty());
        var service = new NoteService(notes, mock(TopicRepository.class), Clock.systemUTC());

        assertThatThrownBy(() -> service.deleteNote(userId, noteId)).isInstanceOf(ResourceNotFoundException.class);
        verify(notes, never()).delete(any());
    }

    @Test
    void planCannotEndBeforeItStarts() {
        var plans = mock(StudyPlanRepository.class);
        var service = new StudyPlanService(plans, mock(StudyTaskRepository.class), Clock.systemUTC());
        var request = new CreateStudyPlanRequest("x", LocalDate.of(2030, 2, 2), LocalDate.of(2030, 2, 1));

        assertThatThrownBy(() -> service.createStudyPlan(userId, request)).isInstanceOf(BadRequestException.class);
        verifyNoInteractions(plans);
    }
}
