package com.studysync.backend.academic.branch.dto;

import com.studysync.backend.academic.branch.Branch;
import java.util.UUID;

public record BranchResponse(UUID id, String name, String code) {

    public static BranchResponse from(Branch b) {
        return new BranchResponse(b.getId(), b.getName(), b.getCode());
    }
}
