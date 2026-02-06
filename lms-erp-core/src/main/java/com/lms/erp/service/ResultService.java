package com.lms.erp.service;

import com.lms.erp.model.Result;
import com.lms.erp.repository.ResultRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional(readOnly = true)
    public Optional<ResultDto> findDtoById(Long id) {
        return resultRepository.findById(id).map(ResultDto::from);
    }

    public List<Result> findAll() {
        return resultRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<ResultDto> findAllDtos() {
        return resultRepository.findAll().stream().map(ResultDto::from).toList();
    }

    public record ResultDto(
            Long id,
            Long studentId,
            String studentName,
            String studentEmail,
            Long courseId,
            String courseName,
            String grade
    ) {
        public static ResultDto from(Result r) {
            return new ResultDto(
                    r.getId(),
                    r.getStudent() == null ? null : r.getStudent().getId(),
                    r.getStudent() == null ? null : r.getStudent().getName(),
                    r.getStudent() == null ? null : r.getStudent().getEmail(),
                    r.getCourse() == null ? null : r.getCourse().getId(),
                    r.getCourse() == null ? null : r.getCourse().getCourseName(),
                    r.getGrade()
            );
        }
    }
}
