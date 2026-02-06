package com.lms.erp.dto.admin;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateSemesterRequest {

    @NotBlank
    private String code;

    private LocalDate startDate;

    private LocalDate endDate;

    private boolean active;
}
