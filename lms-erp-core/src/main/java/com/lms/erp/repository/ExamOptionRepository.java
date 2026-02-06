package com.lms.erp.repository;

import com.lms.erp.model.ExamOption;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExamOptionRepository extends JpaRepository<ExamOption, Long> {

    List<ExamOption> findByQuestion_Id(Long questionId);
}
