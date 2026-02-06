package com.lms.erp.repository;

import com.lms.erp.model.FeeStructure;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeeStructureRepository extends JpaRepository<FeeStructure, Long> {

    List<FeeStructure> findBySemester(String semester);
}
