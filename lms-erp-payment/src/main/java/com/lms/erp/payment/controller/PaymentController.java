package com.lms.erp.payment.controller;

import com.lms.erp.payment.dto.CreatePaymentRequest;
import com.lms.erp.payment.dto.CreatePaymentResponse;
import com.lms.erp.payment.dto.PaymentWebhookRequest;
import com.lms.erp.payment.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('STUDENT','FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<CreatePaymentResponse> create(@Valid @RequestBody CreatePaymentRequest request) {
        return ResponseEntity.ok(paymentService.createPayment(request.getFeeId(), request.getGateway()));
    }

    @PostMapping("/webhook")
    public ResponseEntity<Void> webhook(@Valid @RequestBody PaymentWebhookRequest request) {
        paymentService.handleWebhook(request.getTransactionId(), request.getStatus());
        return ResponseEntity.ok().build();
    }
}
