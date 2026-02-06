package com.lms.erp.service;

import com.lms.erp.model.Course;
import com.lms.erp.model.Exam;
import com.lms.erp.model.ExamAnswer;
import com.lms.erp.model.ExamAttempt;
import com.lms.erp.model.ExamOption;
import com.lms.erp.model.ExamQuestion;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.ExamStatus;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.ExamAnswerRepository;
import com.lms.erp.repository.ExamAttemptRepository;
import com.lms.erp.repository.ExamOptionRepository;
import com.lms.erp.repository.ExamQuestionRepository;
import com.lms.erp.repository.ExamRepository;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamOptionRepository examOptionRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final ExamAnswerRepository examAnswerRepository;
    private final CourseRepository courseRepository;

    @Transactional
    public Exam createExam(Long courseId, String title, Integer durationMinutes) {
        Course course = courseRepository.findById(courseId).orElseThrow();
        Exam exam = new Exam();
        exam.setCourse(course);
        exam.setTitle(title);
        exam.setDurationMinutes(durationMinutes);
        exam.setStatus(ExamStatus.DRAFT);
        return examRepository.save(exam);
    }

    @Transactional
    public Exam publish(Long examId) {
        Exam exam = examRepository.findById(examId).orElseThrow();
        exam.setStatus(ExamStatus.PUBLISHED);
        return examRepository.save(exam);
    }

    @Transactional
    public Exam close(Long examId) {
        Exam exam = examRepository.findById(examId).orElseThrow();
        exam.setStatus(ExamStatus.CLOSED);
        return examRepository.save(exam);
    }

    @Transactional
    public ExamQuestion addQuestion(Long examId, String text, Integer marks) {
        Exam exam = examRepository.findById(examId).orElseThrow();
        ExamQuestion q = new ExamQuestion();
        q.setExam(exam);
        q.setText(text);
        q.setMarks(marks);
        return examQuestionRepository.save(q);
    }

    @Transactional
    public ExamOption addOption(Long questionId, String text, boolean correct) {
        ExamQuestion question = examQuestionRepository.findById(questionId).orElseThrow();
        ExamOption option = new ExamOption();
        option.setQuestion(question);
        option.setText(text);
        option.setCorrect(correct);
        return examOptionRepository.save(option);
    }

    @Transactional(readOnly = true)
    public List<Exam> availableExams(Long courseId) {
        if (courseId != null) {
            return examRepository.findByCourse_Id(courseId).stream().filter(e -> e.getStatus() == ExamStatus.PUBLISHED).toList();
        }
        return examRepository.findByStatus(ExamStatus.PUBLISHED);
    }

    @Transactional
    public ExamAttempt startAttempt(Exam exam, User student) {
        examAttemptRepository.findByExam_IdAndStudent_Id(exam.getId(), student.getId()).ifPresent(a -> {
            throw new IllegalStateException("Only one attempt allowed");
        });

        int total = examQuestionRepository.findByExam_Id(exam.getId()).stream().mapToInt(ExamQuestion::getMarks).sum();

        ExamAttempt attempt = new ExamAttempt();
        attempt.setExam(exam);
        attempt.setStudent(student);
        attempt.setStartedAt(LocalDateTime.now());
        attempt.setTotalMarks(total);
        attempt.setObtainedMarks(0);
        return examAttemptRepository.save(attempt);
    }

    @Transactional
    public ExamAttempt submitAttempt(Long attemptId) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();
        if (attempt.getSubmittedAt() != null) {
            return attempt;
        }

        List<ExamAnswer> answers = examAnswerRepository.findByAttempt_Id(attemptId);
        int obtained = 0;
        for (ExamAnswer a : answers) {
            ExamOption selected = a.getSelectedOption();
            if (selected != null && selected.isCorrect()) {
                obtained += a.getQuestion().getMarks();
            }
        }

        attempt.setObtainedMarks(obtained);
        attempt.setSubmittedAt(LocalDateTime.now());
        return examAttemptRepository.save(attempt);
    }

    @Transactional
    public ExamAnswer saveAnswer(Long attemptId, Long questionId, Long optionId) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId).orElseThrow();
        ExamQuestion question = examQuestionRepository.findById(questionId).orElseThrow();
        ExamOption option = optionId == null ? null : examOptionRepository.findById(optionId).orElseThrow();

        ExamAnswer answer = examAnswerRepository.findByAttempt_Id(attemptId).stream()
                .filter(a -> a.getQuestion().getId().equals(questionId))
                .findFirst()
                .orElseGet(ExamAnswer::new);

        answer.setAttempt(attempt);
        answer.setQuestion(question);
        answer.setSelectedOption(option);
        return examAnswerRepository.save(answer);
    }
}
