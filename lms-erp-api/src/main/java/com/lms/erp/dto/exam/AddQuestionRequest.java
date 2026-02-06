package com.lms.erp.dto.exam;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddQuestionRequest {

    @NotBlank
    private String text;

    @NotNull
    private Integer marks;
}
