package com.lms.erp.service;

import com.lms.erp.model.Submission;
import com.lms.erp.repository.SubmissionRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SubmissionService {

    private final SubmissionRepository submissionRepository;

    public Submission save(Submission submission) {
        return submissionRepository.save(submission);
    }

    public Optional<Submission> findById(Long id) {
        return submissionRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<SubmissionDto> findDtoById(Long id) {
        return submissionRepository.findById(id).map(SubmissionDto::from);
    }

    @Transactional
    public SubmissionDto setMarks(Long submissionId, Integer marks) {
        Submission submission = submissionRepository.findById(submissionId).orElseThrow();
        submission.setMarks(marks);
        Submission saved = submissionRepository.save(submission);
        return SubmissionDto.from(saved);
    }

    public List<Submission> findAll() {
        return submissionRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<SubmissionDto> findAllDtos() {
        return submissionRepository.findAll().stream().map(SubmissionDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<SubmissionDto> findDtosByAssignment(Long assignmentId) {
        return submissionRepository.findByAssignment_Id(assignmentId).stream().map(SubmissionDto::from).toList();
    }

    @Transactional(readOnly = true)
    public Optional<SubmissionDto> findMyDtoForAssignment(Long assignmentId, Long studentId) {
        return submissionRepository.findByAssignment_IdAndStudent_Id(assignmentId, studentId).map(SubmissionDto::from);
    }

    public record SubmissionDto(
            Long id,
            Long assignmentId,
            String assignmentTitle,
            Long studentId,
            String studentName,
            String studentEmail,
            String fileUrl,
            Integer marks
    ) {
        public static SubmissionDto from(Submission s) {
            return new SubmissionDto(
                    s.getId(),
                    s.getAssignment() == null ? null : s.getAssignment().getId(),
                    s.getAssignment() == null ? null : s.getAssignment().getTitle(),
                    s.getStudent() == null ? null : s.getStudent().getId(),
                    s.getStudent() == null ? null : s.getStudent().getName(),
                    s.getStudent() == null ? null : s.getStudent().getEmail(),
                    s.getFileUrl(),
                    s.getMarks()
            );
        }
    }
}
