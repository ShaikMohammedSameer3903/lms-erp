package com.lms.erp.controller;

import com.lms.erp.dto.timetable.UpsertTimetableRequest;
import com.lms.erp.model.Course;
import com.lms.erp.model.Enrollment;
import com.lms.erp.model.TimetableEntry;
import com.lms.erp.model.User;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.EnrollmentRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.TimetableService;
import com.lms.erp.service.TimetableService.TimetableDto;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/timetable")
@RequiredArgsConstructor
public class TimetableController {

    private final TimetableService timetableService;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    @GetMapping("/semester")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<TimetableDto>> bySemester(@RequestParam String semester, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();

        if (me.getRole().name().equals("STUDENT")) {
            boolean allowed = enrollmentRepository.existsByStudent_IdAndCourse_SemesterIgnoreCase(me.getId(), semester);
            if (!allowed) {
                return ResponseEntity.status(403).build();
            }
        }

        return ResponseEntity.ok(timetableService.bySemesterDtos(semester));
    }

    @GetMapping("/faculty/me")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<TimetableDto>> myFaculty(Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(timetableService.byFacultyDtos(me.getId()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<TimetableDto> create(@Valid @RequestBody UpsertTimetableRequest request) {
        Course course = courseRepository.findById(request.getCourseId()).orElseThrow();
        User faculty = userRepository.findById(request.getFacultyId()).orElseThrow();

        TimetableEntry entry = new TimetableEntry();
        entry.setSemester(request.getSemester());
        entry.setDay(request.getDay());
        entry.setStartTime(request.getStartTime());
        entry.setEndTime(request.getEndTime());
        entry.setCourse(course);
        entry.setFaculty(faculty);
        entry.setRoom(request.getRoom());

        return ResponseEntity.ok(timetableService.saveDto(entry));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<TimetableDto> update(@PathVariable Long id, @Valid @RequestBody UpsertTimetableRequest request) {
        TimetableEntry entry = timetableService.findById(id).orElseThrow();
        Course course = courseRepository.findById(request.getCourseId()).orElseThrow();
        User faculty = userRepository.findById(request.getFacultyId()).orElseThrow();

        entry.setSemester(request.getSemester());
        entry.setDay(request.getDay());
        entry.setStartTime(request.getStartTime());
        entry.setEndTime(request.getEndTime());
        entry.setCourse(course);
        entry.setFaculty(faculty);
        entry.setRoom(request.getRoom());

        return ResponseEntity.ok(timetableService.saveDto(entry));
    }
}
