package com.lms.erp.payment.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PaymentWebhookRequest {

    @NotBlank
    private String transactionId;

    @NotBlank
    private String status;
}
