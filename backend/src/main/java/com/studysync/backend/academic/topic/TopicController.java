package com.studysync.backend.academic.topic;

import com.studysync.backend.academic.topic.dto.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class TopicController {

    private final TopicService service;

    public TopicController(TopicService service) {
        this.service = service;
    }

    @PostMapping("/subjects/{subjectId}/topics")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public TopicResponse create(@PathVariable("subjectId") UUID subjectId,
                                @Valid @RequestBody CreateTopicRequest request) {
        return service.createTopic(subjectId, request);
    }

    @GetMapping("/subjects/{subjectId}/topics")
    public List<TopicResponse> all(@PathVariable("subjectId") UUID subjectId) {
        return service.getAllTopics(subjectId);
    }

    @PutMapping("/subjects/{subjectId}/topics/order")
    @PreAuthorize("hasRole('ADMIN')")
    public List<TopicResponse> reorder(@PathVariable("subjectId") UUID subjectId,
                                       @Valid @RequestBody ReorderTopicsRequest request) {
        return service.reorderTopics(subjectId, request.orderedTopicIds());
    }

    @GetMapping("/topics/{id}")
    public TopicResponse one(@PathVariable("id") UUID id) {
        return service.getTopicById(id);
    }

    @PutMapping("/topics/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public TopicResponse update(@PathVariable("id") UUID id, @Valid @RequestBody UpdateTopicRequest request) {
        return service.updateTopic(id, request);
    }

    @DeleteMapping("/topics/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") UUID id) {
        service.deleteTopic(id);
    }
}
