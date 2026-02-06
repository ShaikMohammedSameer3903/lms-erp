package com.lms.erp.repository;

import com.lms.erp.model.Semester;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SemesterRepository extends JpaRepository<Semester, Long> {
    Optional<Semester> findByCode(String code);
    boolean existsByCode(String code);
}
