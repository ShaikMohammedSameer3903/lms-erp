package com.lms.erp.dto.exam;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class QuestionPublicDto {

    private Long id;
    private String text;
    private Integer marks;
    private List<OptionPublicDto> options;
}
