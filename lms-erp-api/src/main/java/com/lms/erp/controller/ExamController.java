package com.lms.erp.controller;

import com.lms.erp.dto.exam.AddOptionRequest;
import com.lms.erp.dto.exam.AddQuestionRequest;
import com.lms.erp.dto.exam.AttemptResultDto;
import com.lms.erp.dto.exam.CreateExamRequest;
import com.lms.erp.dto.exam.ExamDetailDto;
import com.lms.erp.dto.exam.ExamSummaryDto;
import com.lms.erp.dto.exam.OptionPublicDto;
import com.lms.erp.dto.exam.QuestionPublicDto;
import com.lms.erp.dto.exam.SaveAnswerRequest;
import com.lms.erp.dto.exam.StartAttemptResponse;
import com.lms.erp.model.Exam;
import com.lms.erp.model.ExamOption;
import com.lms.erp.model.ExamQuestion;
import com.lms.erp.model.ExamAttempt;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.ExamStatus;
import com.lms.erp.repository.ExamRepository;
import com.lms.erp.repository.ExamAttemptRepository;
import com.lms.erp.repository.ExamOptionRepository;
import com.lms.erp.repository.ExamQuestionRepository;
import com.lms.erp.repository.EnrollmentRepository;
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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
public class ExamController {

    private final ExamService examService;
    private final ExamRepository examRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamOptionRepository examOptionRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ExamSummaryDto> create(@Valid @RequestBody CreateExamRequest request) {
        Exam e = examService.createExam(request.getCourseId(), request.getTitle(), request.getDurationMinutes());
        return ResponseEntity.ok(new ExamSummaryDto(e.getId(), e.getCourse().getId(), e.getTitle(), e.getDurationMinutes(), e.getStatus(), e.getStartsAt(), e.getEndsAt()));
    }

    @PostMapping("/{examId}/questions")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ExamDetailDto> addQuestion(@PathVariable Long examId, @Valid @RequestBody AddQuestionRequest request) {
        examService.addQuestion(examId, request.getText(), request.getMarks());
        return getAdmin(examId);
    }

    @PostMapping("/questions/{questionId}/options")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ExamDetailDto> addOption(@PathVariable Long questionId, @Valid @RequestBody AddOptionRequest request) {
        ExamOption option = examService.addOption(questionId, request.getText(), request.isCorrect());
        Long examId = option.getQuestion() == null || option.getQuestion().getExam() == null ? null : option.getQuestion().getExam().getId();
        if (examId == null) {
            return ResponseEntity.badRequest().build();
        }
        return getAdmin(examId);
    }

    @PutMapping("/{examId}/publish")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ExamSummaryDto> publish(@PathVariable Long examId) {
        Exam e = examService.publish(examId);
        return ResponseEntity.ok(new ExamSummaryDto(e.getId(), e.getCourse().getId(), e.getTitle(), e.getDurationMinutes(), e.getStatus(), e.getStartsAt(), e.getEndsAt()));
    }

    @PutMapping("/{examId}/close")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ExamSummaryDto> close(@PathVariable Long examId) {
        Exam e = examService.close(examId);
        return ResponseEntity.ok(new ExamSummaryDto(e.getId(), e.getCourse().getId(), e.getTitle(), e.getDurationMinutes(), e.getStatus(), e.getStartsAt(), e.getEndsAt()));
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<ExamSummaryDto>> available(@RequestParam(required = false) Long courseId) {
        return ResponseEntity.ok(examService.availableExams(courseId).stream()
                .map(e -> new ExamSummaryDto(e.getId(), e.getCourse().getId(), e.getTitle(), e.getDurationMinutes(), e.getStatus(), e.getStartsAt(), e.getEndsAt()))
                .toList());
    }

    @GetMapping("/{examId}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ExamDetailDto> getAdmin(@PathVariable Long examId) {
        Exam exam = examRepository.findById(examId).orElseThrow();
        List<ExamDetailDto.QuestionAdminDto> questions = examQuestionRepository.findByExam_Id(examId).stream()
                .map(q -> {
                    List<ExamDetailDto.OptionAdminDto> opts = examOptionRepository.findByQuestion_Id(q.getId()).stream()
                            .map(o -> new ExamDetailDto.OptionAdminDto(o.getId(), o.getText(), o.isCorrect()))
                            .toList();
                    return new ExamDetailDto.QuestionAdminDto(q.getId(), q.getText(), q.getMarks(), opts);
                })
                .toList();

        return ResponseEntity.ok(new ExamDetailDto(
                exam.getId(),
                exam.getCourse() == null ? null : exam.getCourse().getId(),
                exam.getTitle(),
                exam.getDurationMinutes(),
                exam.getStatus(),
                exam.getStartsAt(),
                exam.getEndsAt(),
                questions
        ));
    }

    @GetMapping("/{examId}/paper")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<QuestionPublicDto>> paper(@PathVariable Long examId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Exam exam = examRepository.findById(examId).orElseThrow();

        if (me.getRole().name().equals("STUDENT")) {
            if (!enrollmentRepository.existsById(new com.lms.erp.model.EnrollmentId(me.getId(), exam.getCourse().getId()))) {
                return ResponseEntity.status(403).build();
            }
            if (exam.getStatus() != ExamStatus.PUBLISHED) {
                return ResponseEntity.status(403).build();
            }
        }

        List<QuestionPublicDto> out = examQuestionRepository.findByExam_Id(examId).stream()
                .map(q -> new QuestionPublicDto(
                        q.getId(),
                        q.getText(),
                        q.getMarks(),
                        examOptionRepository.findByQuestion_Id(q.getId()).stream()
                                .map(o -> new OptionPublicDto(o.getId(), o.getText()))
                                .toList()
                ))
                .toList();

        return ResponseEntity.ok(out);
    }

    @PostMapping("/{examId}/attempts/start")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<StartAttemptResponse> start(@PathVariable Long examId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Exam exam = examRepository.findById(examId).orElseThrow();

        if (me.getRole().name().equals("STUDENT")) {
            if (!enrollmentRepository.existsById(new com.lms.erp.model.EnrollmentId(me.getId(), exam.getCourse().getId()))) {
                return ResponseEntity.status(403).build();
            }
            if (exam.getStatus() != ExamStatus.PUBLISHED) {
                return ResponseEntity.status(403).build();
            }
        }

        ExamAttempt attempt = examService.startAttempt(exam, me);
        return ResponseEntity.ok(new StartAttemptResponse(attempt.getId()));
    }

    @PostMapping("/attempts/{attemptId}/answers")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Void> saveAnswer(@PathVariable Long attemptId, @Valid @RequestBody SaveAnswerRequest request, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();

        if (me.getRole().name().equals("STUDENT")) {
            if (!attempt.getStudent().getId().equals(me.getId())) {
                return ResponseEntity.status(403).build();
            }
            if (attempt.getSubmittedAt() != null) {
                return ResponseEntity.badRequest().build();
            }
        }

        examService.saveAnswer(attemptId, request.getQuestionId(), request.getOptionId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/attempts/{attemptId}/submit")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<AttemptResultDto> submit(@PathVariable Long attemptId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();

        if (me.getRole().name().equals("STUDENT") && !attempt.getStudent().getId().equals(me.getId())) {
            return ResponseEntity.status(403).build();
        }

        ExamAttempt saved = examService.submitAttempt(attemptId);
        Exam exam = saved.getExam();
        return ResponseEntity.ok(new AttemptResultDto(
                saved.getId(),
                exam == null ? null : exam.getId(),
                exam == null || exam.getCourse() == null ? null : exam.getCourse().getId(),
                saved.getStudent() == null ? null : saved.getStudent().getId(),
                saved.getTotalMarks(),
                saved.getObtainedMarks(),
                saved.getSubmittedAt()
        ));
    }

    @GetMapping("/attempts/{attemptId}/result")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<AttemptResultDto> result(@PathVariable Long attemptId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();

        if (me.getRole().name().equals("STUDENT") && !attempt.getStudent().getId().equals(me.getId())) {
            return ResponseEntity.status(403).build();
        }

        Exam exam = attempt.getExam();
        return ResponseEntity.ok(new AttemptResultDto(
                attempt.getId(),
                exam == null ? null : exam.getId(),
                exam == null || exam.getCourse() == null ? null : exam.getCourse().getId(),
                attempt.getStudent() == null ? null : attempt.getStudent().getId(),
                attempt.getTotalMarks(),
                attempt.getObtainedMarks(),
                attempt.getSubmittedAt()
        ));
    }
}
