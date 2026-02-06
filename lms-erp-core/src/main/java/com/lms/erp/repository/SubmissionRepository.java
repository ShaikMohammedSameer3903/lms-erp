package com.lms.erp.repository;

import com.lms.erp.model.Submission;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    List<Submission> findByAssignment_Id(Long assignmentId);

    Optional<Submission> findByAssignment_IdAndStudent_Id(Long assignmentId, Long studentId);
}
