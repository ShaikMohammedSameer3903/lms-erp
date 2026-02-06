package com.lms.erp.dto.exam;

import com.lms.erp.model.enums.ExamStatus;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ExamSummaryDto {

    private Long id;
    private Long courseId;
    private String title;
    private Integer durationMinutes;
    private ExamStatus status;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
}
