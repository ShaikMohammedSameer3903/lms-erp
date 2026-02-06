package com.lms.erp.controller;

import com.lms.erp.dto.course.CreateCourseResourceRequest;
import com.lms.erp.model.Course;
import com.lms.erp.model.CourseResource;
import com.lms.erp.model.User;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.CourseResourceService;
import com.lms.erp.service.CourseResourceService.CourseResourceDto;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseResourceController {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final CourseResourceService courseResourceService;

    @GetMapping("/{courseId}/resources")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<CourseResourceDto>> list(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseResourceService.listByCourse(courseId));
    }

    @PostMapping("/{courseId}/resources")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<CourseResourceDto> create(
            @PathVariable Long courseId,
            @Valid @RequestBody CreateCourseResourceRequest request,
            Authentication authentication
    ) {
        if (courseId == null) return ResponseEntity.badRequest().build();
        if (request == null) return ResponseEntity.badRequest().build();

        String authName = authentication == null ? null : authentication.getName();
        if (authName == null || authName.isBlank()) return ResponseEntity.status(401).build();

        User creator = userRepository.findByEmail(authName).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        if (creator.getRole().name().equals("FACULTY")) {
            if (course.getFaculty() == null || !course.getFaculty().getId().equals(creator.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        String title = request.getTitle() == null ? "" : request.getTitle().trim();
        String url = request.getUrl() == null ? "" : request.getUrl().trim();
        if (title.isBlank() || url.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        if (!isValidUrl(url)) {
            return ResponseEntity.badRequest().build();
        }

        CourseResource saved = courseResourceService.create(course, creator, title, url);
        return ResponseEntity.ok(CourseResourceDto.from(saved));
    }

    @DeleteMapping("/{courseId}/resources/{resourceId}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Void> delete(
            @PathVariable Long courseId,
            @PathVariable Long resourceId,
            Authentication authentication
    ) {
        if (courseId == null || resourceId == null) return ResponseEntity.badRequest().build();

        String authName = authentication == null ? null : authentication.getName();
        if (authName == null || authName.isBlank()) return ResponseEntity.status(401).build();

        User me = userRepository.findByEmail(authName).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        CourseResource resource = courseResourceService.findById(resourceId).orElseThrow();
        if (resource.getCourse() == null || resource.getCourse().getId() == null || !resource.getCourse().getId().equals(courseId)) {
            return ResponseEntity.notFound().build();
        }

        if (me.getRole().name().equals("FACULTY")) {
            if (course.getFaculty() == null || !course.getFaculty().getId().equals(me.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        courseResourceService.delete(resource);
        return ResponseEntity.noContent().build();
    }

    private boolean isValidUrl(String url) {
        try {
            URI uri = URI.create(url);
            String scheme = uri.getScheme();
            if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https"))) {
                return false;
            }
            if (uri.getHost() == null) return false;
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
