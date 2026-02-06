package com.lms.erp.service;

import com.lms.erp.model.StudyMaterial;
import com.lms.erp.repository.StudyMaterialRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
}
