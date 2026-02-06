package com.lms.erp.dto.finance;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateFeeStructureRequest {

    @NotBlank
    private String semester;

    @NotBlank
    private String name;

    @NotNull
    private BigDecimal amount;
}
