package com.lms.erp.service;

import com.lms.erp.model.LearningResource;
import com.lms.erp.repository.LearningResourceRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LearningResourceService {

    private final LearningResourceRepository learningResourceRepository;

    public LearningResource save(LearningResource resource) {
        return learningResourceRepository.save(resource);
    }

    public Optional<LearningResource> findById(Long id) {
        return learningResourceRepository.findById(id);
    }

    public void delete(@NonNull LearningResource resource) {
        learningResourceRepository.delete(resource);
    }

    @Transactional(readOnly = true)
    public List<LearningResourceDto> listDtos() {
        return learningResourceRepository.findAllByOrderByCreatedAtDesc().stream().map(LearningResourceDto::from).toList();
    }

    public record LearningResourceDto(
            Long id,
            String type,
            String title,
            String url,
            String originalFileName,
            String createdAt,
            String createdByName,
            String createdByEmail
    ) {
        public static LearningResourceDto from(LearningResource r) {
            return new LearningResourceDto(
                    r.getId(),
                    r.getType() == null ? null : r.getType().name(),
                    r.getTitle(),
                    r.getUrl(),
                    r.getOriginalFileName(),
                    r.getCreatedAt() == null ? null : r.getCreatedAt().toString(),
                    r.getCreatedBy() == null ? null : r.getCreatedBy().getName(),
                    r.getCreatedBy() == null ? null : r.getCreatedBy().getEmail()
            );
        }
    }
}
