package com.lms.erp.controller;

import com.lms.erp.dto.attendance.AttendancePercentageResponse;
import com.lms.erp.dto.attendance.MarkAttendanceRequest;
import com.lms.erp.model.Attendance;
import com.lms.erp.model.Course;
import com.lms.erp.model.EnrollmentId;
import com.lms.erp.model.User;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.EnrollmentRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.AttendanceService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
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
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<AttendanceService.AttendanceDto>> list() {
        return ResponseEntity.ok(attendanceService.findAllDtos());
    }

    @GetMapping("/courses/{courseId}")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<AttendanceService.AttendanceDto>> listByCourse(@PathVariable Long courseId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        if (me.getRole().name().equals("STUDENT")) {
            if (!enrollmentRepository.existsById(new EnrollmentId(me.getId(), courseId))) {
                return ResponseEntity.status(403).build();
            }
            return ResponseEntity.ok(attendanceService.listForStudentCourse(courseId, me.getId())
                    .stream()
                    .map(AttendanceService.AttendanceDto::from)
                    .toList());
        }

        if (me.getRole().name().equals("FACULTY")) {
            if (course.getFaculty() == null || !course.getFaculty().getId().equals(me.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        return ResponseEntity.ok(attendanceService.listForCourse(courseId)
                .stream()
                .map(AttendanceService.AttendanceDto::from)
                .toList());
    }

    @GetMapping("/courses/{courseId}/percentage")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<AttendancePercentageResponse> percentage(@PathVariable Long courseId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();

        if (me.getRole().name().equals("STUDENT") && !enrollmentRepository.existsById(new EnrollmentId(me.getId(), courseId))) {
            return ResponseEntity.status(403).build();
        }

        long total = attendanceService.totalClasses(courseId, me.getId());
        long present = attendanceService.presentClasses(courseId, me.getId());
        double pct = total == 0 ? 0.0 : (present * 100.0 / total);
        return ResponseEntity.ok(new AttendancePercentageResponse(courseId, me.getId(), total, present, pct));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Attendance> mark(@RequestBody Attendance attendance) {
        return ResponseEntity.ok(attendanceService.save(attendance));
    }

    @PostMapping("/courses/{courseId}/mark")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<AttendanceService.AttendanceDto>> markForCourse(
            @PathVariable @NonNull Long courseId,
            @RequestBody @NonNull MarkAttendanceRequest request,
            Authentication authentication
    ) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        if (me.getRole().name().equals("FACULTY")) {
            if (course.getFaculty() == null || !course.getFaculty().getId().equals(me.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        List<AttendanceService.MarkItem> items = (request.getItems() == null ? List.<MarkAttendanceRequest.Item>of() : request.getItems())
                .stream()
                .map(i -> new AttendanceService.MarkItem(i.getStudentId(), i.getStatus()))
                .toList();

        List<AttendanceService.AttendanceDto> out = attendanceService.markBulk(courseId, request.getDate(), items);
        return ResponseEntity.ok(out);
    }
}
