package com.lms.erp.repository;

import com.lms.erp.model.Enrollment;
import com.lms.erp.model.EnrollmentId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrollmentRepository extends JpaRepository<Enrollment, EnrollmentId> {

    List<Enrollment> findByStudent_Id(Long studentId);

    List<Enrollment> findByCourse_Id(Long courseId);

    boolean existsByStudent_IdAndCourse_SemesterIgnoreCase(Long studentId, String semester);
}
