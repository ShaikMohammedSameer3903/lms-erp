package com.lms.erp.service;

import com.lms.erp.model.StudyMaterial;
import com.lms.erp.repository.StudyMaterialRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StudyMaterialService {

    private final StudyMaterialRepository studyMaterialRepository;

    public StudyMaterial save(StudyMaterial material) {
        return studyMaterialRepository.save(material);
    }

    public Optional<StudyMaterial> findById(Long id) {
        return studyMaterialRepository.findById(id);
    }

    public List<StudyMaterial> listByCourse(Long courseId) {
        return studyMaterialRepository.findByCourse_Id(courseId);
    }

    @Transactional(readOnly = true)
    public List<StudyMaterialDto> listDtosByCourse(Long courseId) {
        return studyMaterialRepository.findByCourse_Id(courseId).stream().map(StudyMaterialDto::from).toList();
    }

    public record StudyMaterialDto(
            Long id,
            Long courseId,
            String title,
            String originalFileName,
            String uploadedAt,
            Long uploadedById,
            String uploadedByName,
            String uploadedByEmail
    ) {
        public static StudyMaterialDto from(StudyMaterial m) {
            return new StudyMaterialDto(
                    m.getId(),
                    m.getCourse() == null ? null : m.getCourse().getId(),
                    m.getTitle(),
                    m.getOriginalFileName(),
                    m.getUploadedAt() == null ? null : m.getUploadedAt().toString(),
                    m.getUploadedBy() == null ? null : m.getUploadedBy().getId(),
                    m.getUploadedBy() == null ? null : m.getUploadedBy().getName(),
                    m.getUploadedBy() == null ? null : m.getUploadedBy().getEmail()
            );
        }
    }
}
