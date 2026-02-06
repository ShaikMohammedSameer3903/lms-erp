package com.lms.erp.dto.library;

import com.lms.erp.model.LearningResource;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateLearningLinkRequest {

    @NotNull
    private LearningResource.ResourceType type;

    @NotBlank
    private String title;

    @NotBlank
    private String url;
}
