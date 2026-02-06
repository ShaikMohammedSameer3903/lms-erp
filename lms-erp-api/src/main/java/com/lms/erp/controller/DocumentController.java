package com.lms.erp.controller;

import com.lms.erp.model.Document;
import com.lms.erp.model.User;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.DocumentService;
import com.lms.erp.service.DocumentService.DocumentDto;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;
    private final UserRepository userRepository;

    @Value("${storage.documents-path:uploads/documents}")
    private String documentsPath;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','FINANCE','SUPER_ADMIN')")
    public ResponseEntity<List<DocumentDto>> myDocuments(Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(documentService.listDtosForUser(me.getId()));
    }

    @PostMapping("/admin/upload")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Document> uploadForUser(
            @RequestParam("userId") Long userId,
            @RequestParam("type") Document.DocumentType type,
            @RequestParam("name") String name,
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        User user = userRepository.findById(userId).orElseThrow();

        Path baseDir = Paths.get(documentsPath).toAbsolutePath().normalize();
        Files.createDirectories(baseDir);

        String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String stored = UUID.randomUUID() + "_" + original;
        Path target = baseDir.resolve(stored);
        Files.copy(file.getInputStream(), target);

        Document doc = new Document();
        doc.setUser(user);
        doc.setType(type);
        doc.setName(name);
        doc.setOriginalFileName(original);
        doc.setStoredFileName(stored);
        doc.setStoragePath(target.toString());
        doc.setCreatedAt(LocalDateTime.now());

        return ResponseEntity.ok(documentService.save(doc));
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','FINANCE','SUPER_ADMIN')")
    public ResponseEntity<Resource> download(@PathVariable Long id, Authentication authentication) throws MalformedURLException {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Document doc = documentService.findById(id).orElseThrow();

        boolean allowed = doc.getUser() != null && doc.getUser().getId().equals(me.getId());
        if (!allowed && !(me.getRole().name().equals("ADMIN") || me.getRole().name().equals("SUPER_ADMIN"))) {
            return ResponseEntity.status(403).build();
        }

        Path path = Path.of(doc.getStoragePath());
        Resource resource = new UrlResource(path.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getOriginalFileName() + "\"")
                .body(resource);
    }
}
