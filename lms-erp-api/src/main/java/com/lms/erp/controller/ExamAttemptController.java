package com.lms.erp.controller;

import com.lms.erp.dto.exam.AttemptResultDto;
import com.lms.erp.dto.exam.OptionPublicDto;
import com.lms.erp.dto.exam.QuestionPublicDto;
import com.lms.erp.dto.exam.SaveAnswerRequest;
import com.lms.erp.dto.exam.StartAttemptResponse;
import com.lms.erp.model.EnrollmentId;
import com.lms.erp.model.Exam;
import com.lms.erp.model.ExamAttempt;
import com.lms.erp.model.ExamQuestion;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.ExamStatus;
import com.lms.erp.repository.EnrollmentRepository;
import com.lms.erp.repository.ExamAttemptRepository;
import com.lms.erp.repository.ExamOptionRepository;
import com.lms.erp.repository.ExamQuestionRepository;
import com.lms.erp.repository.ExamRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.ExamService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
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
@RequestMapping("/api/exam-attempts")
@RequiredArgsConstructor
public class ExamAttemptController {

    private final ExamService examService;
    private final ExamRepository examRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamOptionRepository examOptionRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    @PostMapping("/exams/{examId}/start")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<StartAttemptResponse> start(@PathVariable Long examId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Exam exam = examRepository.findById(examId).orElseThrow();

        if (exam.getStatus() != ExamStatus.PUBLISHED) {
            return ResponseEntity.status(400).build();
        }

        if (me.getRole().name().equals("STUDENT") && !enrollmentRepository.existsById(new EnrollmentId(me.getId(), exam.getCourse().getId()))) {
            return ResponseEntity.status(403).build();
        }

        ExamAttempt attempt = examService.startAttempt(exam, me);
        return ResponseEntity.ok(new StartAttemptResponse(attempt.getId()));
    }

    @GetMapping("/{attemptId}/questions")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<QuestionPublicDto>> questions(@PathVariable Long attemptId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();

        if (me.getRole().name().equals("STUDENT") && !attempt.getStudent().getId().equals(me.getId())) {
            return ResponseEntity.status(403).build();
        }

        List<ExamQuestion> questions = examQuestionRepository.findByExam_Id(attempt.getExam().getId());
        return ResponseEntity.ok(questions.stream().map(q -> new QuestionPublicDto(
                q.getId(),
                q.getText(),
                q.getMarks(),
                examOptionRepository.findByQuestion_Id(q.getId()).stream().map(o -> new OptionPublicDto(o.getId(), o.getText())).toList()
        )).toList());
    }

    @PostMapping("/{attemptId}/answer")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Void> answer(@PathVariable Long attemptId, @Valid @RequestBody SaveAnswerRequest request, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();

        if (me.getRole().name().equals("STUDENT") && !attempt.getStudent().getId().equals(me.getId())) {
            return ResponseEntity.status(403).build();
        }

        examService.saveAnswer(attemptId, request.getQuestionId(), request.getOptionId());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{attemptId}/submit")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<AttemptResultDto> submit(@PathVariable Long attemptId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();

        if (me.getRole().name().equals("STUDENT") && !attempt.getStudent().getId().equals(me.getId())) {
            return ResponseEntity.status(403).build();
        }

        ExamAttempt submitted = examService.submitAttempt(attemptId);
        return ResponseEntity.ok(new AttemptResultDto(
                submitted.getId(),
                submitted.getExam().getId(),
                submitted.getExam().getCourse().getId(),
                submitted.getStudent().getId(),
                submitted.getTotalMarks(),
                submitted.getObtainedMarks(),
                submitted.getSubmittedAt()
        ));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<AttemptResultDto>> myAttempts(Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(examAttemptRepository.findByStudent_Id(me.getId()).stream()
                .filter(a -> a.getSubmittedAt() != null)
                .map(a -> new AttemptResultDto(a.getId(), a.getExam().getId(), a.getExam().getCourse().getId(), a.getStudent().getId(), a.getTotalMarks(), a.getObtainedMarks(), a.getSubmittedAt()))
                .toList());
    }
}
