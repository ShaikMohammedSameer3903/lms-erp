package com.lms.erp.dto.exam;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateExamRequest {

    @NotNull
    private Long courseId;

    @NotBlank
    private String title;

    @NotNull
    private Integer durationMinutes;
}
