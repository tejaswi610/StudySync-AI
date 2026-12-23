package com.studysync.backend.academic.branch;

import com.studysync.backend.academic.branch.dto.BranchResponse;
import com.studysync.backend.academic.branch.dto.CreateBranchRequest;
import com.studysync.backend.academic.branch.dto.UpdateBranchRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/branches")
public class BranchController {

    private final BranchService service;

    public BranchController(BranchService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public BranchResponse create(@Valid @RequestBody CreateBranchRequest request) {
        return service.createBranch(request);
    }

    @GetMapping
    public List<BranchResponse> all() {
        return service.getAllBranches();
    }

    @GetMapping("/{id}")
    public BranchResponse one(@PathVariable("id") UUID id) {
        return service.getBranchById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public BranchResponse update(@PathVariable("id") UUID id, @Valid @RequestBody UpdateBranchRequest request) {
        return service.updateBranch(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") UUID id) {
        service.deleteBranch(id);
    }
}
