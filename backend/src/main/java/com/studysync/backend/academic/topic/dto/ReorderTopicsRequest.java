package com.studysync.backend.academic.topic.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

public record ReorderTopicsRequest(@NotEmpty List<@NotNull UUID> orderedTopicIds) {
}
