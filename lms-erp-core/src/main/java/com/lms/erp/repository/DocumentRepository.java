package com.lms.erp.repository;

import com.lms.erp.model.Document;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<Document, Long> {

    List<Document> findByUser_IdOrderByCreatedAtDesc(Long userId);
}
