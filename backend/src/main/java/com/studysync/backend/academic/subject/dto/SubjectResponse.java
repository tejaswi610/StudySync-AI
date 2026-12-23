package com.studysync.backend.academic.subject.dto;

import com.studysync.backend.academic.subject.Subject;
import java.util.UUID;

public record SubjectResponse(
        UUID id,
        String name,
        String code,
        UUID branchId,
        String branchName
) {
    public static SubjectResponse from(Subject s) {
        return new SubjectResponse(s.getId(), s.getName(), s.getCode(),
                s.getBranch().getId(), s.getBranch().getName());
    }
}
