package com.lms.erp.service;

import com.lms.erp.model.Course;
import com.lms.erp.repository.CourseRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.lang.NonNull;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;

    public Course create(@NonNull Course course) {
        return courseRepository.save(course);
    }

    public Optional<Course> findById(@NonNull Long id) {
        return courseRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<CourseDto> findDtoById(@NonNull Long id) {
        return courseRepository.findById(id)
                .map(CourseDto::from);
    }

    public List<Course> findAll() {
        return courseRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<CourseDto> findAllDtos() {
        return courseRepository.findAll().stream()
                .map(CourseDto::from)
                .toList();
    }

    public record CourseDto(
            Long id,
            String courseName,
            String semester,
            Integer credits,
            Long facultyId,
            String facultyName,
            String facultyEmail
    ) {
        public static CourseDto from(Course c) {
            return new CourseDto(
                    c.getId(),
                    c.getCourseName(),
                    c.getSemester(),
                    c.getCredits(),
                    c.getFaculty() == null ? null : c.getFaculty().getId(),
                    c.getFaculty() == null ? null : c.getFaculty().getName(),
                    c.getFaculty() == null ? null : c.getFaculty().getEmail()
            );
        }
    }
}
