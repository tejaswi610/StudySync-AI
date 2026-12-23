package com.studysync.backend.progress;

import com.studysync.backend.common.response.PageResponse;
import com.studysync.backend.common.util.Paging;
import com.studysync.backend.progress.dto.ProgressResponse;
import com.studysync.backend.progress.dto.ProgressSummaryResponse;
import com.studysync.backend.progress.dto.UpdateProgressRequest;
import com.studysync.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me/progress")
public class ProgressController {

    private final ProgressService service;

    public ProgressController(ProgressService service) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<ProgressResponse> all(@AuthenticationPrincipal AuthUser me,
                                              @RequestParam(name = "page", defaultValue = "0") int page,
                                              @RequestParam(name = "size", defaultValue = "20") int size) {
        return PageResponse.from(service.getMyProgress(me.id(), Paging.of(page, size, Sort.unsorted())));
    }

    @GetMapping("/weak")
    public List<ProgressResponse> weak(@AuthenticationPrincipal AuthUser me) {
        return service.getWeakTopics(me.id());
    }

    @GetMapping("/revision")
    public List<ProgressResponse> revision(@AuthenticationPrincipal AuthUser me) {
        return service.getTopicsDueForRevision(me.id());
    }

    @GetMapping("/summary")
    public ProgressSummaryResponse summary(@AuthenticationPrincipal AuthUser me) {
        return service.getProgressSummary(me.id());
    }

    @GetMapping("/{topicId}")
    public ProgressResponse one(@AuthenticationPrincipal AuthUser me, @PathVariable("topicId") UUID topicId) {
        return service.getProgressByTopic(me.id(), topicId);
    }

    @PutMapping("/{topicId}")
    public ProgressResponse update(@AuthenticationPrincipal AuthUser me, @PathVariable("topicId") UUID topicId,
                                   @Valid @RequestBody UpdateProgressRequest request) {
        return service.updateProgress(me.id(), topicId, request);
    }

    @PatchMapping("/{topicId}/complete")
    public ProgressResponse complete(@AuthenticationPrincipal AuthUser me, @PathVariable("topicId") UUID topicId) {
        return service.markTopicCompleted(me.id(), topicId);
    }
}
