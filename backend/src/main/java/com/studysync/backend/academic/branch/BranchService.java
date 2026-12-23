package com.studysync.backend.academic.branch;

import com.studysync.backend.academic.branch.dto.BranchResponse;
import com.studysync.backend.academic.branch.dto.CreateBranchRequest;
import com.studysync.backend.academic.branch.dto.UpdateBranchRequest;
import com.studysync.backend.academic.subject.SubjectRepository;
import com.studysync.backend.common.exception.DuplicateResourceException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BranchService {

    private final BranchRepository branches;
    private final SubjectRepository subjects;

    public BranchService(BranchRepository branches, SubjectRepository subjects) {
        this.branches = branches;
        this.subjects = subjects;
    }

    @Transactional
    public BranchResponse createBranch(CreateBranchRequest request) {
        String name = request.name().trim();
        String code = request.code().trim();
        if (branches.existsByNameIgnoreCase(name) || branches.existsByCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("A branch with this name or code already exists");
        }
        return BranchResponse.from(branches.saveAndFlush(new Branch(name, code)));
    }

    public List<BranchResponse> getAllBranches() {
        return branches.findAll(Sort.by("name")).stream().map(BranchResponse::from).toList();
    }

    public BranchResponse getBranchById(UUID id) {
        return BranchResponse.from(find(id));
    }

    @Transactional
    public BranchResponse updateBranch(UUID id, UpdateBranchRequest request) {
        Branch branch = find(id);
        String name = request.name().trim();
        String code = request.code().trim();
        if (branches.existsByNameIgnoreCaseAndIdNot(name, id) || branches.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new DuplicateResourceException("A branch with this name or code already exists");
        }
        branch.setName(name);
        branch.setCode(code);
        return BranchResponse.from(branch);
    }

    @Transactional
    public void deleteBranch(UUID id) {
        Branch branch = find(id);
        if (subjects.existsByBranch_Id(id)) {
            throw new DuplicateResourceException("Branch still has subjects; delete them first");
        }
        branches.delete(branch);
    }

    private Branch find(UUID id) {
        return branches.findById(id).orElseThrow(() -> new ResourceNotFoundException("Branch not found"));
    }
}
