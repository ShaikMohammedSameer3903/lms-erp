package com.lms.erp.payment.service;

import com.lms.erp.model.Fee;
import com.lms.erp.model.Payment;
import com.lms.erp.model.enums.FeeStatus;
import com.lms.erp.model.enums.NotificationType;
import com.lms.erp.model.enums.PaymentStatus;
import com.lms.erp.payment.dto.CreatePaymentResponse;
import com.lms.erp.repository.FeeRepository;
import com.lms.erp.repository.PaymentRepository;
import com.lms.erp.service.NotificationService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;

    @Transactional
    public CreatePaymentResponse createPayment(Long feeId, String gateway) {
        Fee fee = feeRepository.findById(feeId).orElseThrow();

        Payment payment = new Payment();
        payment.setFee(fee);
        payment.setGateway(gateway);
        payment.setTransactionId(UUID.randomUUID().toString());
        payment.setStatus(PaymentStatus.CREATED);

        Payment saved = paymentRepository.save(payment);
        return new CreatePaymentResponse(saved.getId(), saved.getGateway(), saved.getTransactionId(), saved.getStatus().name());
    }

    @Transactional
    public void handleWebhook(String transactionId, String status) {
        Payment payment = paymentRepository.findByTransactionId(transactionId).orElseThrow();

        PaymentStatus paymentStatus;
        try {
            paymentStatus = PaymentStatus.valueOf(status.toUpperCase());
        } catch (Exception e) {
            paymentStatus = PaymentStatus.FAILED;
        }

        payment.setStatus(paymentStatus);

        Fee fee = payment.getFee();
        if (paymentStatus == PaymentStatus.SUCCESS) {
            fee.setStatus(FeeStatus.PAID);

            if (fee.getStudent() != null) {
                notificationService.create(
                        fee.getStudent(),
                        "Payment successful",
                        "Your fee payment was successful for semester " + fee.getSemester() + ".",
                        NotificationType.PAYMENT
                );
            }
        }

        paymentRepository.save(payment);
        feeRepository.save(fee);
    }
}
