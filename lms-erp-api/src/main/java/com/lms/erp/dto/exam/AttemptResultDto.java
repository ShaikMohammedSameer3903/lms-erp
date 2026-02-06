package com.lms.erp.dto.exam;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AttemptResultDto {

    private Long attemptId;
    private Long examId;
    private Long courseId;
    private Long studentId;
    private int totalMarks;
    private int obtainedMarks;
    private LocalDateTime submittedAt;
}
