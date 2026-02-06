package com.lms.erp.dto.exam;

import com.lms.erp.model.enums.ExamStatus;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ExamDetailDto {

    private Long id;
    private Long courseId;
    private String title;
    private Integer durationMinutes;
    private ExamStatus status;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
    private List<QuestionAdminDto> questions;

    @Getter
    @AllArgsConstructor
    public static class QuestionAdminDto {
        private Long id;
        private String text;
        private Integer marks;
        private List<OptionAdminDto> options;
    }

    @Getter
    @AllArgsConstructor
    public static class OptionAdminDto {
        private Long id;
        private String text;
        private boolean correct;
    }
}
