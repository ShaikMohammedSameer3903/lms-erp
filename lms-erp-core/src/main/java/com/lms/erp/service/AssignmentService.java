package com.lms.erp.service;

import com.lms.erp.model.Assignment;
import java.time.LocalDateTime;
import com.lms.erp.repository.AssignmentRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;

    public Assignment save(Assignment assignment) {
        return assignmentRepository.save(assignment);
    }

    public Optional<Assignment> findById(Long id) {
        return assignmentRepository.findById(id);
    }

    public List<Assignment> findAll() {
        return assignmentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<AssignmentDto> findAllDtos() {
        return assignmentRepository.findAll().stream()
                .map(AssignmentDto::from)
                .toList();
    }

    public List<Assignment> findByCourse(Long courseId) {
        return assignmentRepository.findByCourse_Id(courseId);
    }

    @Transactional(readOnly = true)
    public List<AssignmentDto> findDtosByCourse(Long courseId) {
        return assignmentRepository.findByCourse_Id(courseId).stream()
                .map(AssignmentDto::from)
                .toList();
    }

    public record AssignmentDto(
            Long id,
            Long courseId,
            String courseName,
            String semester,
            String title,
            LocalDateTime deadline
    ) {
        public static AssignmentDto from(Assignment a) {
            return new AssignmentDto(
                    a.getId(),
                    a.getCourse() == null ? null : a.getCourse().getId(),
                    a.getCourse() == null ? null : a.getCourse().getCourseName(),
                    a.getCourse() == null ? null : a.getCourse().getSemester(),
                    a.getTitle(),
                    a.getDeadline()
            );
        }
    }
}
