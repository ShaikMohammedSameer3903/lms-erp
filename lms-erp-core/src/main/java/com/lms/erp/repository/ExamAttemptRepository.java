package com.lms.erp.repository;

import com.lms.erp.model.ExamAttempt;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {

    Optional<ExamAttempt> findByExam_IdAndStudent_Id(Long examId, Long studentId);

    List<ExamAttempt> findByStudent_Id(Long studentId);
}
