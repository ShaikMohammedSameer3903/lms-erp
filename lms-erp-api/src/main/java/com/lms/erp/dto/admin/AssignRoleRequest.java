package com.lms.erp.dto.admin;

import com.lms.erp.model.enums.UserRole;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AssignRoleRequest {

    @NotNull
    private UserRole role;
}
