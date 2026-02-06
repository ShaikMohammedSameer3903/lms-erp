package com.lms.erp.service;

import com.lms.erp.model.Course;
import com.lms.erp.model.Enrollment;
import com.lms.erp.model.EnrollmentId;
import com.lms.erp.model.User;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.EnrollmentRepository;
import com.lms.erp.repository.UserRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    @Transactional
    public Enrollment enroll(Long studentId, Long courseId) {
        EnrollmentId id = new EnrollmentId(studentId, courseId);
        if (enrollmentRepository.existsById(id)) {
            return enrollmentRepository.findById(id).orElseThrow();
        }

        User student = userRepository.findById(studentId).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        Enrollment enrollment = new Enrollment();
        enrollment.setId(id);
        enrollment.setStudent(student);
        enrollment.setCourse(course);

        return enrollmentRepository.save(enrollment);
    }

    @Transactional(readOnly = true)
    public List<Enrollment> findMyEnrollments(Long studentId) {
        return enrollmentRepository.findByStudent_Id(studentId);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> findMyEnrollmentDtos(Long studentId) {
        return enrollmentRepository.findByStudent_Id(studentId).stream()
                .map(EnrollmentDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Enrollment> findByCourse(Long courseId) {
        return enrollmentRepository.findByCourse_Id(courseId);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> findByCourseDtos(Long courseId) {
        return enrollmentRepository.findByCourse_Id(courseId).stream()
                .map(EnrollmentDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> findAllDtos() {
        return enrollmentRepository.findAll().stream()
                .map(EnrollmentDto::from)
                .toList();
    }

    public record EnrollmentDto(
            Long studentId,
            String studentName,
            String studentEmail,
            Long courseId,
            String courseName,
            String semester,
            Integer credits
    ) {
        public static EnrollmentDto from(Enrollment e) {
            return new EnrollmentDto(
                    e.getStudent() == null ? null : e.getStudent().getId(),
                    e.getStudent() == null ? null : e.getStudent().getName(),
                    e.getStudent() == null ? null : e.getStudent().getEmail(),
                    e.getCourse() == null ? null : e.getCourse().getId(),
                    e.getCourse() == null ? null : e.getCourse().getCourseName(),
                    e.getCourse() == null ? null : e.getCourse().getSemester(),
                    e.getCourse() == null ? null : e.getCourse().getCredits()
            );
        }
    }
}
