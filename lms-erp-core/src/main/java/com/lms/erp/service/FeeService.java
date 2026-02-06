package com.lms.erp.service;

import com.lms.erp.model.Fee;
import com.lms.erp.repository.FeeRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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

    public List<Fee> findAll() {
        return feeRepository.findAll();
    }
}
