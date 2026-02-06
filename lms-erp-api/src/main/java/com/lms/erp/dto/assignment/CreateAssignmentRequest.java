package com.lms.erp.dto.assignment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateAssignmentRequest {

    @NotNull
    private Long courseId;

    @NotBlank
    private String title;

    private LocalDateTime deadline;
}
