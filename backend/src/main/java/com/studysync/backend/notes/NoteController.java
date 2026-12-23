package com.studysync.backend.notes;

import com.studysync.backend.common.response.PageResponse;
import com.studysync.backend.common.util.Paging;
import com.studysync.backend.notes.dto.CreateNoteRequest;
import com.studysync.backend.notes.dto.NoteResponse;
import com.studysync.backend.notes.dto.UpdateNoteRequest;
import com.studysync.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class NoteController {

    private final NoteService service;

    public NoteController(NoteService service) {
        this.service = service;
    }

    @PostMapping("/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public NoteResponse create(@AuthenticationPrincipal AuthUser me, @Valid @RequestBody CreateNoteRequest request) {
        return service.createNote(me.id(), request);
    }

    @GetMapping("/notes")
    public PageResponse<NoteResponse> all(@AuthenticationPrincipal AuthUser me,
                                          @RequestParam(name = "page", defaultValue = "0") int page,
                                          @RequestParam(name = "size", defaultValue = "20") int size) {
        return PageResponse.from(service.getMyNotes(me.id(), newest(page, size)));
    }

    @GetMapping("/notes/search")
    public PageResponse<NoteResponse> search(@AuthenticationPrincipal AuthUser me,
                                             @RequestParam("keyword") String keyword,
                                             @RequestParam(name = "page", defaultValue = "0") int page,
                                             @RequestParam(name = "size", defaultValue = "20") int size) {
        return PageResponse.from(service.searchNotes(me.id(), keyword, newest(page, size)));
    }

    @GetMapping("/topics/{topicId}/notes")
    public PageResponse<NoteResponse> byTopic(@AuthenticationPrincipal AuthUser me,
                                              @PathVariable("topicId") UUID topicId,
                                              @RequestParam(name = "page", defaultValue = "0") int page,
                                              @RequestParam(name = "size", defaultValue = "20") int size) {
        return PageResponse.from(service.getNotesByTopic(me.id(), topicId, newest(page, size)));
    }

    @GetMapping("/notes/{id}")
    public NoteResponse one(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id) {
        return service.getNoteById(me.id(), id);
    }

    @PutMapping("/notes/{id}")
    public NoteResponse update(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id,
                               @Valid @RequestBody UpdateNoteRequest request) {
        return service.updateNote(me.id(), id, request);
    }

    @DeleteMapping("/notes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthUser me, @PathVariable("id") UUID id) {
        service.deleteNote(me.id(), id);
    }

    private static Pageable newest(int page, int size) {
        return Paging.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt").and(Sort.by("id")));
    }
}
