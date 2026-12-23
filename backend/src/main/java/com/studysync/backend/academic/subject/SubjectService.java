package com.studysync.backend.academic.subject;

import com.studysync.backend.academic.branch.Branch;
import com.studysync.backend.academic.branch.BranchRepository;
import com.studysync.backend.academic.subject.dto.CreateSubjectRequest;
import com.studysync.backend.academic.subject.dto.SubjectResponse;
import com.studysync.backend.academic.subject.dto.UpdateSubjectRequest;
import com.studysync.backend.academic.topic.TopicRepository;
import com.studysync.backend.common.exception.DuplicateResourceException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class SubjectService {

    private final SubjectRepository subjects;
    private final BranchRepository branches;
    private final TopicRepository topics;
    private final UserSubjectRepository selections;

    public SubjectService(SubjectRepository subjects, BranchRepository branches,
                          TopicRepository topics, UserSubjectRepository selections) {
        this.subjects = subjects;
        this.branches = branches;
        this.topics = topics;
        this.selections = selections;
    }

    @Transactional
    public SubjectResponse createSubject(CreateSubjectRequest request) {
        Branch branch = branch(request.branchId());
        String code = request.code().trim();
        if (existsByCodeAndBranch(branch.getId(), code)) {
            throw new DuplicateResourceException("Subject code already exists in this branch");
        }
        return SubjectResponse.from(subjects.saveAndFlush(new Subject(branch, request.name().trim(), code)));
    }

    public Page<SubjectResponse> getAllSubjects(Pageable pageable) {
        return subjects.findPage(pageable).map(SubjectResponse::from);
    }

    public SubjectResponse getSubjectById(UUID id) {
        return SubjectResponse.from(find(id));
    }

    public List<SubjectResponse> getSubjectsByBranch(UUID branchId) {
        branch(branchId);
        return subjects.findByBranch_IdOrderByName(branchId).stream().map(SubjectResponse::from).toList();
    }

    @Transactional
    public SubjectResponse updateSubject(UUID id, UpdateSubjectRequest request) {
        Subject subject = find(id);
        Branch branch = branch(request.branchId());
        String code = request.code().trim();
        if (subjects.existsByCodeIgnoreCaseAndBranch_IdAndIdNot(code, branch.getId(), id)) {
            throw new DuplicateResourceException("Subject code already exists in this branch");
        }
        subject.setBranch(branch);
        subject.setName(request.name().trim());
        subject.setCode(code);
        return SubjectResponse.from(subject);
    }

    @Transactional
    public void deleteSubject(UUID id) {
        Subject subject = find(id);
        if (topics.existsBySubjectId(id) || selections.existsBySubjectId(id)) {
            throw new DuplicateResourceException("Subject has topics or student selections and cannot be deleted");
        }
        subjects.delete(subject);
    }

    public boolean existsByCodeAndBranch(UUID branchId, String code) {
        return subjects.existsByCodeIgnoreCaseAndBranch_Id(code, branchId);
    }

    private Subject find(UUID id) {
        return subjects.findWithBranchById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found"));
    }

    private Branch branch(UUID id) {
        return branches.findById(id).orElseThrow(() -> new ResourceNotFoundException("Branch not found"));
    }
}
