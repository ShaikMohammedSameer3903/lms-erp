package com.lms.erp.service;

import com.lms.erp.model.Attendance;
import com.lms.erp.model.AttendanceId;
import com.lms.erp.model.Course;
import com.lms.erp.model.EnrollmentId;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.AttendanceStatus;
import com.lms.erp.repository.AttendanceRepository;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.EnrollmentRepository;
import com.lms.erp.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public Attendance save(Attendance attendance) {
        return attendanceRepository.save(attendance);
    }

    public Optional<Attendance> findById(AttendanceId id) {
        return attendanceRepository.findById(id);
    }

    public List<Attendance> findAll() {
        return attendanceRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<AttendanceDto> findAllDtos() {
        return attendanceRepository.findAll().stream()
                .map(AttendanceDto::from)
                .toList();
    }

    public List<Attendance> listForStudentCourse(Long courseId, Long studentId) {
        return attendanceRepository.findByCourse_IdAndStudent_IdOrderById_DateAsc(courseId, studentId);
    }

    public List<Attendance> listForCourse(Long courseId) {
        return attendanceRepository.findByCourse_IdOrderById_DateAsc(courseId);
    }

    public long totalClasses(Long courseId, Long studentId) {
        return attendanceRepository.countByCourse_IdAndStudent_Id(courseId, studentId);
    }

    public long presentClasses(Long courseId, Long studentId) {
        return attendanceRepository.countByCourse_IdAndStudent_IdAndStatus(courseId, studentId, AttendanceStatus.PRESENT);
    }

    @Transactional
    public List<AttendanceDto> markBulk(Long courseId, LocalDate date, List<MarkItem> items) {
        Course course = courseRepository.findById(courseId).orElseThrow();

        for (MarkItem item : items) {
            Long studentId = item.studentId();
            if (!enrollmentRepository.existsById(new EnrollmentId(studentId, courseId))) {
                continue;
            }

            User student = userRepository.findById(studentId).orElseThrow();
            AttendanceId id = new AttendanceId(studentId, courseId, date);
            Attendance a = attendanceRepository.findById(id).orElseGet(Attendance::new);
            a.setId(id);
            a.setCourse(course);
            a.setStudent(student);
            a.setStatus(item.status());
            attendanceRepository.save(a);
        }

        return attendanceRepository.findByCourse_IdOrderById_DateAsc(courseId).stream()
                .filter(a -> a.getId().getDate().equals(date))
                .map(AttendanceDto::from)
                .toList();
    }

    public record MarkItem(
            Long studentId,
            AttendanceStatus status
    ) {
    }

    public record AttendanceDto(
            Long studentId,
            Long courseId,
            LocalDate date,
            AttendanceStatus status
    ) {
        public static AttendanceDto from(Attendance a) {
            return new AttendanceDto(
                    a.getStudent().getId(),
                    a.getCourse().getId(),
                    a.getId().getDate(),
                    a.getStatus()
            );
        }
    }
}
