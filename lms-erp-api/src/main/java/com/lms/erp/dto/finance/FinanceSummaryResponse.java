package com.lms.erp.dto.finance;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class FinanceSummaryResponse {

    private String semester;
    private long totalAssigned;
    private long paidCount;
    private long pendingCount;
    private BigDecimal totalAmount;
}
