package com.lms.erp.controller;

import com.lms.erp.dto.admin.AssignFacultyRequest;
import com.lms.erp.dto.admin.AssignRoleRequest;
import com.lms.erp.dto.admin.CreateSemesterRequest;
import com.lms.erp.dto.admin.CreateUserRequest;
import com.lms.erp.model.Course;
import com.lms.erp.model.Semester;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.UserRole;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.SemesterRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.CourseService.CourseDto;
import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final SemesterRepository semesterRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<User> createUser(@Valid @RequestBody CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().build();
        }

        User u = new User();
        u.setName(request.getName());
        u.setEmail(request.getEmail());
        u.setPassword(passwordEncoder.encode(request.getPassword()));
        u.setRole(request.getRole());
        u.setDepartment(request.getDepartment());
        return ResponseEntity.ok(userRepository.save(u));
    }

    @PutMapping("/users/{id}/role")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<User> assignRole(@PathVariable Long id, @Valid @RequestBody AssignRoleRequest request) {
        User u = userRepository.findById(id).orElseThrow();
        u.setRole(request.getRole());
        return ResponseEntity.ok(userRepository.save(u));
    }

    @PostMapping("/semesters")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Semester> createSemester(@Valid @RequestBody CreateSemesterRequest request) {
        if (semesterRepository.existsByCode(request.getCode())) {
            return ResponseEntity.badRequest().build();
        }

        Semester s = new Semester();
        s.setCode(request.getCode());
        s.setStartDate(request.getStartDate());
        s.setEndDate(request.getEndDate());
        s.setActive(request.isActive());
        return ResponseEntity.ok(semesterRepository.save(s));
    }

    @GetMapping("/semesters")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<Semester>> listSemesters() {
        return ResponseEntity.ok(semesterRepository.findAll());
    }

    @PutMapping("/courses/{courseId}/faculty")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<CourseDto> assignFacultyToCourse(@PathVariable Long courseId, @Valid @RequestBody AssignFacultyRequest request) {
        Course course = courseRepository.findById(courseId).orElseThrow();
        User faculty = userRepository.findById(request.getFacultyId()).orElseThrow();
        if (faculty.getRole() != UserRole.FACULTY) {
            return ResponseEntity.badRequest().build();
        }
        course.setFaculty(faculty);
        Course saved = courseRepository.save(course);
        return ResponseEntity.ok(CourseDto.from(saved));
    }

    @GetMapping("/reports/summary")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> summary() {
        Map<String, Object> out = new HashMap<>();
        out.put("users", userRepository.count());
        out.put("courses", courseRepository.count());

        Map<String, Long> roles = new HashMap<>();
        for (UserRole role : UserRole.values()) {
            roles.put(role.name(), userRepository.findAll().stream().filter(u -> u.getRole() == role).count());
        }
        out.put("usersByRole", roles);

        return ResponseEntity.ok(out);
    }
}
