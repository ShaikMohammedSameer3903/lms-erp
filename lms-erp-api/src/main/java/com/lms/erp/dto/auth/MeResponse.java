package com.lms.erp.dto.auth;

import com.lms.erp.model.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MeResponse {

    private Long id;
    private String name;
    private String email;
    private UserRole role;
    private String department;
}
