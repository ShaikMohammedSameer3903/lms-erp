package com.lms.erp.repository;

import com.lms.erp.model.StudyMaterial;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudyMaterialRepository extends JpaRepository<StudyMaterial, Long> {

    List<StudyMaterial> findByCourse_Id(Long courseId);
}
