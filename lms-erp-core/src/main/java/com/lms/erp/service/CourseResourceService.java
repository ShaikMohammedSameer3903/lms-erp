package com.lms.erp.service;

import com.lms.erp.model.Course;
import com.lms.erp.model.CourseResource;
import com.lms.erp.model.User;
import com.lms.erp.repository.CourseResourceRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CourseResourceService {

    private final CourseResourceRepository courseResourceRepository;

    @Transactional(readOnly = true)
    public List<CourseResourceDto> listByCourse(@NonNull Long courseId) {
        return courseResourceRepository.findByCourse_IdOrderByCreatedAtDesc(courseId)
                .stream()
                .map(CourseResourceDto::from)
                .toList();
    }

    @Transactional
    public CourseResource create(@NonNull Course course, @NonNull User createdBy, @NonNull String title, @NonNull String url) {
        CourseResource r = new CourseResource();
        r.setCourse(course);
        r.setCreatedBy(createdBy);
        r.setTitle(title);
        r.setUrl(url);
        r.setCreatedAt(Instant.now());
        return courseResourceRepository.save(r);
    }

    @Transactional(readOnly = true)
    public Optional<CourseResource> findById(@NonNull Long id) {
        return courseResourceRepository.findById(id);
    }

    @Transactional
    public void delete(@NonNull CourseResource resource) {
        courseResourceRepository.delete(resource);
    }

    public record CourseResourceDto(
            Long id,
            Long courseId,
            String title,
            String url,
            Long createdById,
            String createdByName,
            String createdByEmail,
            Instant createdAt
    ) {
        public static CourseResourceDto from(CourseResource r) {
            return new CourseResourceDto(
                    r.getId(),
                    r.getCourse() == null ? null : r.getCourse().getId(),
                    r.getTitle(),
                    r.getUrl(),
                    r.getCreatedBy() == null ? null : r.getCreatedBy().getId(),
                    r.getCreatedBy() == null ? null : r.getCreatedBy().getName(),
                    r.getCreatedBy() == null ? null : r.getCreatedBy().getEmail(),
                    r.getCreatedAt()
            );
        }
    }
}
