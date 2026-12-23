package com.studysync.backend.academic.subject;

import com.studysync.backend.academic.subject.dto.SubjectResponse;
import com.studysync.backend.security.AuthUser;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me/subjects")
public class StudentSubjectController {

    private final StudentSubjectService service;

    public StudentSubjectController(StudentSubjectService service) {
        this.service = service;
    }

    @PostMapping("/{subjectId}")
    @ResponseStatus(HttpStatus.CREATED)
    public SubjectResponse select(@AuthenticationPrincipal AuthUser me, @PathVariable("subjectId") UUID subjectId) {
        return service.selectSubject(me.id(), subjectId);
    }

    @DeleteMapping("/{subjectId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal AuthUser me, @PathVariable("subjectId") UUID subjectId) {
        service.removeSubject(me.id(), subjectId);
    }

    @GetMapping
    public List<SubjectResponse> mine(@AuthenticationPrincipal AuthUser me) {
        return service.getMySubjects(me.id());
    }
}
