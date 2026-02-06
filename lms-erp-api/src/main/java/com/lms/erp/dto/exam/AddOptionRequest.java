package com.lms.erp.dto.exam;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddOptionRequest {

    @NotBlank
    private String text;

    private boolean correct;
}
