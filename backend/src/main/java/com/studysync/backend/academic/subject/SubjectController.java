package com.studysync.backend.academic.subject;

import com.studysync.backend.academic.subject.dto.CreateSubjectRequest;
import com.studysync.backend.academic.subject.dto.SubjectResponse;
import com.studysync.backend.academic.subject.dto.UpdateSubjectRequest;
import com.studysync.backend.common.response.PageResponse;
import com.studysync.backend.common.util.Paging;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @PostMapping("/subjects")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public SubjectResponse create(@Valid @RequestBody CreateSubjectRequest request) {
        return subjectService.createSubject(request);
    }

    @GetMapping("/subjects")
    public PageResponse<SubjectResponse> all(@RequestParam(name = "page", defaultValue = "0") int page,
                                             @RequestParam(name = "size", defaultValue = "20") int size) {
        return PageResponse.from(subjectService.getAllSubjects(
                Paging.of(page, size, Sort.by("name").and(Sort.by("id")))));
    }

    @GetMapping("/subjects/{id}")
    public SubjectResponse one(@PathVariable("id") UUID id) {
        return subjectService.getSubjectById(id);
    }

    @GetMapping("/branches/{branchId}/subjects")
    public List<SubjectResponse> byBranch(@PathVariable("branchId") UUID branchId) {
        return subjectService.getSubjectsByBranch(branchId);
    }

    @PutMapping("/subjects/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public SubjectResponse update(@PathVariable("id") UUID id, @Valid @RequestBody UpdateSubjectRequest request) {
        return subjectService.updateSubject(id, request);
    }

    @DeleteMapping("/subjects/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") UUID id) {
        subjectService.deleteSubject(id);
    }
}
