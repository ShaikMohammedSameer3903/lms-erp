package com.lms.erp.service;

import com.lms.erp.model.Document;
import com.lms.erp.repository.DocumentRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;

    public Document save(Document document) {
        return documentRepository.save(document);
    }

    public Optional<Document> findById(Long id) {
        return documentRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<DocumentDto> listDtosForUser(Long userId) {
        return documentRepository.findByUser_IdOrderByCreatedAtDesc(userId).stream().map(DocumentDto::from).toList();
    }

    public List<Document> listForUser(Long userId) {
        return documentRepository.findByUser_IdOrderByCreatedAtDesc(userId);
    }

    public record DocumentDto(
            Long id,
            String type,
            String name,
            String createdAt,
            String originalFileName
    ) {
        public static DocumentDto from(Document d) {
            return new DocumentDto(
                    d.getId(),
                    d.getType() == null ? null : d.getType().name(),
                    d.getName(),
                    d.getCreatedAt() == null ? null : d.getCreatedAt().toString(),
                    d.getOriginalFileName()
            );
        }
    }
}
