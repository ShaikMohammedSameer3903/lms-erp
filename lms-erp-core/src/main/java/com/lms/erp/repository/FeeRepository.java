package com.lms.erp.repository;

import com.lms.erp.model.Fee;
import com.lms.erp.model.enums.FeeStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeeRepository extends JpaRepository<Fee, Long> {

    List<Fee> findByStudent_Id(Long studentId);

    long countBySemesterAndStatus(String semester, FeeStatus status);
}
