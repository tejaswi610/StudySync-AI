package com.studysync.backend.academic.subject;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SubjectRepository extends JpaRepository<Subject, UUID> {

    @EntityGraph(attributePaths = "branch")
    @Query("select s from Subject s")
    Page<Subject> findPage(Pageable pageable);

    @EntityGraph(attributePaths = "branch")
    Optional<Subject> findWithBranchById(UUID id);

    @EntityGraph(attributePaths = "branch")
    List<Subject> findByBranch_IdOrderByName(UUID branchId);

    @EntityGraph(attributePaths = "branch")
    @Query("select s from Subject s where s.id in "
            + "(select u.subjectId from UserSubject u where u.userId = :userId) order by s.name")
    List<Subject> findSelectedBy(@Param("userId") UUID userId);

    boolean existsByBranch_Id(UUID branchId);
    boolean existsByCodeIgnoreCaseAndBranch_Id(String code, UUID branchId);
    boolean existsByCodeIgnoreCaseAndBranch_IdAndIdNot(String code, UUID branchId, UUID id);
}
