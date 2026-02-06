package com.lms.erp.service;

import com.lms.erp.model.Fee;
import com.lms.erp.model.FeeStructure;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.FeeStatus;
import com.lms.erp.repository.FeeRepository;
import com.lms.erp.repository.FeeStructureRepository;
import com.lms.erp.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FinanceService {

    private final FeeStructureRepository feeStructureRepository;
    private final FeeRepository feeRepository;
    private final UserRepository userRepository;

    public FeeStructure createFeeStructure(FeeStructure fs) {
        return feeStructureRepository.save(fs);
    }

    public List<FeeStructure> listFeeStructures(String semester) {
        if (semester == null || semester.isBlank()) {
            return feeStructureRepository.findAll();
        }
        return feeStructureRepository.findBySemester(semester);
    }

    @Transactional
    public Fee assignFeeToStudent(Long studentId, Long feeStructureId) {
        User student = userRepository.findById(studentId).orElseThrow();
        FeeStructure fs = feeStructureRepository.findById(feeStructureId).orElseThrow();

        Fee fee = new Fee();
        fee.setStudent(student);
        fee.setFeeStructure(fs);
        fee.setSemester(fs.getSemester());
        fee.setAmount(fs.getAmount());
        fee.setStatus(FeeStatus.PENDING);
        return feeRepository.save(fee);
    }

    @Transactional
    public List<Fee> assignFeeToStudents(List<Long> studentIds, Long feeStructureId) {
        return studentIds.stream().map(id -> assignFeeToStudent(id, feeStructureId)).toList();
    }

    public List<Fee> myFees(Long studentId) {
        return feeRepository.findByStudent_Id(studentId);
    }

    public long countPaid(String semester) {
        return feeRepository.countBySemesterAndStatus(semester, FeeStatus.PAID);
    }

    public long countPending(String semester) {
        return feeRepository.countBySemesterAndStatus(semester, FeeStatus.PENDING);
    }

    public BigDecimal totalAmount(List<Fee> fees) {
        return fees.stream().map(Fee::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
