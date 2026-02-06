package com.lms.erp.dto.exam;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SaveAnswerRequest {

    @NotNull
    private Long questionId;

    private Long optionId;
}
