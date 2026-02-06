package com.lms.erp.service;

import com.lms.erp.model.Result;
import com.lms.erp.repository.ResultRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ResultService {

    private final ResultRepository resultRepository;

    public Result save(Result result) {
        return resultRepository.save(result);
    }

    public Optional<Result> findById(Long id) {
        return resultRepository.findById(id);
    }

    public List<Result> findAll() {
        return resultRepository.findAll();
    }
}
