package com.lms.erp.dto.admin;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AssignFacultyRequest {

    @NotNull
    private Long facultyId;
}
