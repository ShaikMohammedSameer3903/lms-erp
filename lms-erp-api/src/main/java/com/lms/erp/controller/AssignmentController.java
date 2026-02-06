package com.lms.erp.controller;

import com.lms.erp.dto.assignment.CreateAssignmentRequest;
import com.lms.erp.model.Assignment;
import com.lms.erp.model.Course;
import com.lms.erp.model.Enrollment;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.NotificationType;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.EnrollmentRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.AssignmentService;
import com.lms.erp.service.AssignmentService.AssignmentDto;
import com.lms.erp.service.NotificationService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @GetMapping
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentDto>> list() {
        return ResponseEntity.ok(assignmentService.findAllDtos());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<AssignmentDto> get(@PathVariable Long id) {
        return assignmentService.findById(id)
                .map(AssignmentDto::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/courses/{courseId}")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentDto>> byCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(assignmentService.findDtosByCourse(courseId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<AssignmentDto> create(@Valid @RequestBody CreateAssignmentRequest request, Authentication authentication) {
        User creator = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Course course = courseRepository.findById(request.getCourseId()).orElseThrow();

        if (creator.getRole().name().equals("FACULTY")) {
            if (course.getFaculty() == null || !course.getFaculty().getId().equals(creator.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        Assignment assignment = new Assignment();
        assignment.setCourse(course);
        assignment.setTitle(request.getTitle());
        assignment.setDeadline(request.getDeadline());
        Assignment saved = assignmentService.save(assignment);

        Long courseId = saved.getCourse() == null ? null : saved.getCourse().getId();
        if (courseId != null) {
            List<Enrollment> enrollments = enrollmentRepository.findByCourse_Id(courseId);
            for (Enrollment e : enrollments) {
                notificationService.create(
                        e.getStudent(),
                        "New assignment",
                        "New assignment: " + saved.getTitle() + " (posted by " + creator.getName() + ")",
                        NotificationType.ASSIGNMENT
                );
            }
        }

        return ResponseEntity.ok(AssignmentDto.from(saved));
    }
}
