package com.lms.erp.controller;

import com.lms.erp.model.Enrollment;
import com.lms.erp.model.User;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.EnrollmentService;
import com.lms.erp.service.EnrollmentService.EnrollmentDto;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;
    private final UserRepository userRepository;

    @PostMapping("/courses/{courseId}")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<EnrollmentDto> enroll(@PathVariable Long courseId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Enrollment e = enrollmentService.enroll(me.getId(), courseId);
        return ResponseEntity.ok(EnrollmentDto.from(e));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<EnrollmentDto>> myEnrollments(Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(enrollmentService.findMyEnrollmentDtos(me.getId()));
    }

    @GetMapping("/courses/{courseId}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<EnrollmentDto>> courseEnrollments(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.findByCourseDtos(courseId));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<EnrollmentDto>> allEnrollments() {
        return ResponseEntity.ok(enrollmentService.findAllDtos());
    }
}
