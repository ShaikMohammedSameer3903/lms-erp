package com.lms.erp.controller;

import com.lms.erp.model.Assignment;
import com.lms.erp.model.Course;
import com.lms.erp.model.Submission;
import com.lms.erp.model.User;
import com.lms.erp.repository.AssignmentRepository;
import com.lms.erp.repository.SubmissionRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.SubmissionService;
import com.lms.erp.service.SubmissionService.SubmissionDto;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/submissions")
@RequiredArgsConstructor
public class SubmissionController {

    private final SubmissionService submissionService;
    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final UserRepository userRepository;

    @Value("${storage.submissions-path:uploads/submissions}")
    private String submissionsPath;

    @GetMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<SubmissionDto>> list() {
        return ResponseEntity.ok(submissionService.findAllDtos());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<SubmissionDto> get(@PathVariable Long id) {
        return submissionService.findDtoById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/assignments/{assignmentId}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<SubmissionDto>> byAssignment(@PathVariable Long assignmentId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Assignment assignment = assignmentRepository.findById(assignmentId).orElseThrow();
        Course course = assignment.getCourse();

        if (me.getRole().name().equals("FACULTY")) {
            if (course == null || course.getFaculty() == null || !course.getFaculty().getId().equals(me.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        return ResponseEntity.ok(submissionService.findDtosByAssignment(assignmentId));
    }

    @GetMapping("/assignments/{assignmentId}/me")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<SubmissionDto> mySubmission(@PathVariable Long assignmentId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return submissionService.findMyDtoForAssignment(assignmentId, me.getId())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/assignments/{assignmentId}/submit")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<SubmissionDto> submit(
            @PathVariable Long assignmentId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) throws IOException {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Assignment assignment = assignmentRepository.findById(assignmentId).orElseThrow();

        Path baseDir = Paths.get(submissionsPath).toAbsolutePath().normalize();
        Files.createDirectories(baseDir);

        String original = file.getOriginalFilename() == null ? "submission" : file.getOriginalFilename();
        String stored = java.util.UUID.randomUUID() + "_" + original;
        Path target = baseDir.resolve(stored);
        Files.copy(file.getInputStream(), target);

        Submission submission = submissionRepository
                .findByAssignment_IdAndStudent_Id(assignmentId, me.getId())
                .orElseGet(Submission::new);

        submission.setAssignment(assignment);
        submission.setStudent(me);
        submission.setFileUrl(target.toString());
        if (submission.getMarks() == null) {
            submission.setMarks(0);
        }

        Submission saved = submissionService.save(submission);
        return ResponseEntity.ok(SubmissionDto.from(saved));
    }

    @PutMapping("/{id}/marks")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<SubmissionDto> setMarks(@PathVariable Long id, @RequestParam("marks") Integer marks) {
        return ResponseEntity.ok(submissionService.setMarks(id, marks));
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Resource> download(@PathVariable Long id, Authentication authentication) throws MalformedURLException {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Submission submission = submissionService.findById(id).orElseThrow();

        if (me.getRole().name().equals("STUDENT")) {
            if (submission.getStudent() == null || submission.getStudent().getId() == null || !submission.getStudent().getId().equals(me.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        if (me.getRole().name().equals("FACULTY")) {
            Assignment assignment = submission.getAssignment();
            Course course = assignment == null ? null : assignment.getCourse();
            if (course == null || course.getFaculty() == null || !course.getFaculty().getId().equals(me.getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        Path path = Path.of(submission.getFileUrl());
        Resource resource = new UrlResource(path.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment")
                .body(resource);
    }
}
