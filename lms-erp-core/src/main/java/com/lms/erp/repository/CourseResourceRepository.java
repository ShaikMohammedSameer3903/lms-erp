package com.lms.erp.repository;

import com.lms.erp.model.CourseResource;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseResourceRepository extends JpaRepository<CourseResource, Long> {
    List<CourseResource> findByCourse_IdOrderByCreatedAtDesc(Long courseId);
}
