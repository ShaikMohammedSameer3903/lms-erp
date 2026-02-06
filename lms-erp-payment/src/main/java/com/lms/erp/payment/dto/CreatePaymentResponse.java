package com.lms.erp.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreatePaymentResponse {

    private Long paymentId;
    private String gateway;
    private String transactionId;
    private String status;
}
