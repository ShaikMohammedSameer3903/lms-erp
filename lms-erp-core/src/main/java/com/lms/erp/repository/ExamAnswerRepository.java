package com.lms.erp.repository;

import com.lms.erp.model.ExamAnswer;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExamAnswerRepository extends JpaRepository<ExamAnswer, Long> {

    List<ExamAnswer> findByAttempt_Id(Long attemptId);
}
