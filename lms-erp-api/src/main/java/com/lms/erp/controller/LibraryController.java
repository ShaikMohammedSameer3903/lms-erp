package com.lms.erp.controller;

import com.lms.erp.dto.library.CreateLearningLinkRequest;
import com.lms.erp.model.LearningResource;
import com.lms.erp.model.User;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.LearningResourceService;
import com.lms.erp.service.LearningResourceService.LearningResourceDto;
import jakarta.validation.Valid;
import java.io.IOException;
import java.net.MalformedURLException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/library")
@RequiredArgsConstructor
public class LibraryController {

    private final LearningResourceService learningResourceService;
    private final UserRepository userRepository;

    @Value("${storage.library-path:uploads/library}")
    private String libraryPath;

    @GetMapping
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','FINANCE','SUPER_ADMIN')")
    public ResponseEntity<List<LearningResourceDto>> list() {
        return ResponseEntity.ok(learningResourceService.listDtos());
    }

    @PostMapping("/link")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<LearningResourceDto> createLink(
            @Valid @RequestBody CreateLearningLinkRequest request,
            Authentication authentication
    ) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();

        String url = request.getUrl() == null ? "" : request.getUrl().trim();
        if (!isValidUrl(url)) {
            return ResponseEntity.badRequest().build();
        }

        LearningResource.ResourceType type = request.getType();
        if (type != LearningResource.ResourceType.YOUTUBE && type != LearningResource.ResourceType.LINK) {
            return ResponseEntity.badRequest().build();
        }

        LearningResource r = new LearningResource();
        r.setType(type);
        r.setTitle(request.getTitle().trim());
        r.setUrl(url);
        r.setCreatedBy(me);
        r.setCreatedAt(LocalDateTime.now());

        LearningResource saved = learningResourceService.save(r);
        return ResponseEntity.ok(LearningResourceDto.from(saved));
    }

    @PostMapping("/upload")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<LearningResourceDto> upload(
            @RequestParam("type") LearningResource.ResourceType type,
            @RequestParam("title") String title,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) throws IOException {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();

        if (type == LearningResource.ResourceType.YOUTUBE || type == LearningResource.ResourceType.LINK) {
            return ResponseEntity.badRequest().build();
        }

        Path baseDir = Paths.get(libraryPath).toAbsolutePath().normalize();
        Files.createDirectories(baseDir);

        String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String stored = UUID.randomUUID() + "_" + original;
        Path target = baseDir.resolve(stored);
        Files.copy(file.getInputStream(), target);

        LearningResource r = new LearningResource();
        r.setType(type);
        r.setTitle(title);
        r.setOriginalFileName(original);
        r.setStoredFileName(stored);
        r.setStoragePath(target.toString());
        r.setCreatedBy(me);
        r.setCreatedAt(LocalDateTime.now());

        LearningResource saved = learningResourceService.save(r);
        return ResponseEntity.ok(LearningResourceDto.from(saved));
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','FINANCE','SUPER_ADMIN')")
    public ResponseEntity<Resource> download(@PathVariable Long id) throws MalformedURLException {
        LearningResource r = learningResourceService.findById(id).orElseThrow();
        if (r.getStoragePath() == null || r.getStoragePath().isBlank()) {
            return ResponseEntity.notFound().build();
        }

        Path path = Path.of(r.getStoragePath());
        Resource resource = new UrlResource(path.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        String fileName = r.getOriginalFileName() == null ? "file" : r.getOriginalFileName();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                .body(resource);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        LearningResource r = learningResourceService.findById(id).orElseThrow();
        learningResourceService.delete(Objects.requireNonNull(r));
        return ResponseEntity.noContent().build();
    }

    private boolean isValidUrl(String url) {
        try {
            URI uri = URI.create(url);
            String scheme = uri.getScheme();
            if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https"))) {
                return false;
            }
            if (uri.getHost() == null) return false;
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
