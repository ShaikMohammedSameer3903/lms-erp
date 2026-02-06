package com.lms.erp.service;

import com.lms.erp.model.Fee;
import com.lms.erp.repository.FeeRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FeeService {

    private final FeeRepository feeRepository;

    public Fee save(Fee fee) {
        return feeRepository.save(fee);
    }

    public Optional<Fee> findById(Long id) {
        return feeRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<FeeDto> findDtoById(Long id) {
        return feeRepository.findById(id).map(FeeDto::from);
    }

    public List<Fee> findAll() {
        return feeRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<FeeDto> findAllDtos() {
        return feeRepository.findAll().stream().map(FeeDto::from).toList();
    }

    public record FeeDto(
            Long id,
            Long studentId,
            String studentName,
            String studentEmail,
            String semester,
            String amount,
            String status
    ) {
        public static FeeDto from(Fee f) {
            return new FeeDto(
                    f.getId(),
                    f.getStudent() == null ? null : f.getStudent().getId(),
                    f.getStudent() == null ? null : f.getStudent().getName(),
                    f.getStudent() == null ? null : f.getStudent().getEmail(),
                    f.getSemester(),
                    f.getAmount() == null ? null : f.getAmount().toPlainString(),
                    f.getStatus() == null ? null : f.getStatus().name()
            );
        }
    }
}
