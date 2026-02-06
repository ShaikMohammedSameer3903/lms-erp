package com.lms.erp.repository;

import com.lms.erp.model.Attendance;
import com.lms.erp.model.AttendanceId;
import com.lms.erp.model.enums.AttendanceStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttendanceRepository extends JpaRepository<Attendance, AttendanceId> {

    List<Attendance> findByCourse_IdAndStudent_IdOrderById_DateAsc(Long courseId, Long studentId);

    List<Attendance> findByCourse_IdOrderById_DateAsc(Long courseId);

    long countByCourse_IdAndStudent_Id(Long courseId, Long studentId);

    long countByCourse_IdAndStudent_IdAndStatus(Long courseId, Long studentId, AttendanceStatus status);
}
