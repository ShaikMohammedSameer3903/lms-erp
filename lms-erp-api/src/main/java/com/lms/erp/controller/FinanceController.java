package com.lms.erp.controller;

import com.lms.erp.dto.finance.AssignFeeRequest;
import com.lms.erp.dto.finance.CreateFeeStructureRequest;
import com.lms.erp.dto.finance.FinanceSummaryResponse;
import com.lms.erp.model.Fee;
import com.lms.erp.model.FeeStructure;
import com.lms.erp.model.Payment;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.FeeStatus;
import com.lms.erp.model.enums.PaymentStatus;
import com.lms.erp.repository.FeeRepository;
import com.lms.erp.repository.PaymentRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.FinanceService;
import com.lms.erp.service.FinanceService.MyFeeDto;
import com.lms.erp.service.FinanceService.PaymentDto;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/finance")
@RequiredArgsConstructor
public class FinanceController {

    private final FinanceService financeService;
    private final UserRepository userRepository;
    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;

    @PostMapping("/fee-structures")
    @PreAuthorize("hasAnyRole('FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<FeeStructure> createFeeStructure(@Valid @RequestBody CreateFeeStructureRequest request) {
        FeeStructure fs = new FeeStructure();
        fs.setSemester(request.getSemester());
        fs.setName(request.getName());
        fs.setAmount(request.getAmount());
        return ResponseEntity.ok(financeService.createFeeStructure(fs));
    }

    @GetMapping("/fee-structures")
    @PreAuthorize("hasAnyRole('STUDENT','FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<FeeStructure>> listFeeStructures(@RequestParam(required = false) String semester) {
        return ResponseEntity.ok(financeService.listFeeStructures(semester));
    }

    @PostMapping("/assign")
    @PreAuthorize("hasAnyRole('FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<MyFeeDto>> assign(@Valid @RequestBody AssignFeeRequest request) {
        return ResponseEntity.ok(financeService.assignFeeDtosToStudents(request.getStudentIds(), request.getFeeStructureId()));
    }

    @GetMapping("/my-fees")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<MyFeeDto>> myFees(Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(financeService.myFeeDtos(me.getId()));
    }

    @PostMapping("/refund/{paymentId}")
    @PreAuthorize("hasAnyRole('FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<PaymentDto> refund(@PathVariable Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId).orElseThrow();
        payment.setStatus(PaymentStatus.REFUNDED);

        Fee fee = payment.getFee();
        fee.setStatus(FeeStatus.PENDING);
        feeRepository.save(fee);

        Payment saved = paymentRepository.save(payment);
        return ResponseEntity.ok(PaymentDto.from(saved));
    }

    @GetMapping("/reports/summary")
    @PreAuthorize("hasAnyRole('FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<FinanceSummaryResponse> summary(@RequestParam String semester) {
        List<Fee> semesterFees = feeRepository.findAll().stream().filter(f -> semester.equalsIgnoreCase(f.getSemester())).toList();
        long paid = financeService.countPaid(semester);
        long pending = financeService.countPending(semester);
        long totalAssigned = semesterFees.size();
        BigDecimal totalAmount = financeService.totalAmount(semesterFees);
        return ResponseEntity.ok(new FinanceSummaryResponse(semester, totalAssigned, paid, pending, totalAmount));
    }
}
