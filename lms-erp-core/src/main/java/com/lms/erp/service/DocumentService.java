package com.lms.erp.service;

import com.lms.erp.model.Document;
import com.lms.erp.repository.DocumentRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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

    public List<Document> listForUser(Long userId) {
        return documentRepository.findByUser_IdOrderByCreatedAtDesc(userId);
    }
}
