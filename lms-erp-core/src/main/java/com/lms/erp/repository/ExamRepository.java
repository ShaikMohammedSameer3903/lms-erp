package com.lms.erp.repository;

import com.lms.erp.model.Exam;
import com.lms.erp.model.enums.ExamStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExamRepository extends JpaRepository<Exam, Long> {

    List<Exam> findByCourse_Id(Long courseId);

    List<Exam> findByStatus(ExamStatus status);
}
