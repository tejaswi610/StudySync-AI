package com.studysync.backend.notes;

import com.studysync.backend.academic.topic.TopicRepository;
import com.studysync.backend.common.exception.BadRequestException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.notes.dto.CreateNoteRequest;
import com.studysync.backend.notes.dto.NoteResponse;
import com.studysync.backend.notes.dto.UpdateNoteRequest;
import java.time.Clock;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class NoteService {

    private final NoteRepository notes;
    private final TopicRepository topics;
    private final Clock clock;

    public NoteService(NoteRepository notes, TopicRepository topics, Clock clock) {
        this.notes = notes;
        this.topics = topics;
        this.clock = clock;
    }

    @Transactional
    public NoteResponse createNote(UUID userId, CreateNoteRequest request) {
        requireTopic(request.topicId());
        return NoteResponse.from(notes.save(new Note(userId, request.topicId(), request.title().trim(),
                request.content(), clock.instant())));
    }

    public Page<NoteResponse> getMyNotes(UUID userId, Pageable pageable) {
        return notes.findByUserId(userId, pageable).map(NoteResponse::from);
    }

    public NoteResponse getNoteById(UUID userId, UUID noteId) {
        return NoteResponse.from(owned(userId, noteId));
    }

    @Transactional
    public NoteResponse updateNote(UUID userId, UUID noteId, UpdateNoteRequest request) {
        Note note = owned(userId, noteId);
        requireTopic(request.topicId());
        note.update(request.topicId(), request.title().trim(), request.content(), clock.instant());
        return NoteResponse.from(note);
    }

    @Transactional
    public void deleteNote(UUID userId, UUID noteId) {
        notes.delete(owned(userId, noteId));
    }

    public Page<NoteResponse> searchNotes(UUID userId, String keyword, Pageable pageable) {
        if (keyword == null || keyword.isBlank() || keyword.length() > 100) {
            throw new BadRequestException("keyword must be 1 to 100 characters");
        }
        String escaped = keyword.trim().toLowerCase(Locale.ROOT)
                .replace("!", "!!").replace("%", "!%").replace("_", "!_");
        return notes.search(userId, "%" + escaped + "%", pageable).map(NoteResponse::from);
    }

    public Page<NoteResponse> getNotesByTopic(UUID userId, UUID topicId, Pageable pageable) {
        requireTopic(topicId);
        return notes.findByUserIdAndTopicId(userId, topicId, pageable).map(NoteResponse::from);
    }

    /** Another user's note is reported as missing, so IDs cannot be probed. */
    private Note owned(UUID userId, UUID noteId) {
        return notes.findByIdAndUserId(noteId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found"));
    }

    private void requireTopic(UUID topicId) {
        if (topicId != null && !topics.existsById(topicId)) {
            throw new ResourceNotFoundException("Topic not found");
        }
    }
}
