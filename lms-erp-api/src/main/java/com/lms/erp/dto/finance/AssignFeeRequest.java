package com.lms.erp.dto.finance;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AssignFeeRequest {

    @NotNull
    private Long feeStructureId;

    @NotNull
    private List<Long> studentIds;
}
