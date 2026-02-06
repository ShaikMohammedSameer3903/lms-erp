package com.lms.erp.controller;

import com.lms.erp.model.Course;
import com.lms.erp.service.CourseService;
import com.lms.erp.service.CourseService.CourseDto;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @GetMapping
    public ResponseEntity<List<CourseDto>> list() {
        return ResponseEntity.ok(courseService.findAllDtos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseDto> get(@PathVariable @NonNull Long id) {
        return courseService.findDtoById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<CourseDto> create(@RequestBody @NonNull Course course) {
        Course saved = courseService.create(course);
        return ResponseEntity.ok(CourseDto.from(saved));
    }
}
