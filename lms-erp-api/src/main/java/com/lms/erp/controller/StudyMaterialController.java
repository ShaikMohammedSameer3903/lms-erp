package com.lms.erp.controller;

import com.lms.erp.model.Course;
import com.lms.erp.model.EnrollmentId;
import com.lms.erp.model.StudyMaterial;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.NotificationType;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.EnrollmentRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.NotificationService;
import com.lms.erp.service.StudyMaterialService;
import com.lms.erp.service.StudyMaterialService.StudyMaterialDto;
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
@RequestMapping("/api/materials")
@RequiredArgsConstructor
public class StudyMaterialController {

    private final StudyMaterialService studyMaterialService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Value("${storage.materials-path:uploads/materials}")
    private String materialsPath;

    @GetMapping("/courses/{courseId}")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<StudyMaterialDto>> list(@PathVariable Long courseId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        boolean allowed = false;
        if (me.getRole().name().equals("STUDENT")) {
            allowed = enrollmentRepository.existsById(new EnrollmentId(me.getId(), courseId));
        } else if (me.getRole().name().equals("FACULTY")) {
            allowed = course.getFaculty() != null && course.getFaculty().getId().equals(me.getId());
        } else {
            allowed = true;
        }

        if (!allowed) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(studyMaterialService.listDtosByCourse(courseId));
    }

    @PostMapping("/courses/{courseId}/upload")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<StudyMaterialDto> upload(
            @PathVariable Long courseId,
            @RequestParam("title") String title,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) throws IOException {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        if (me.getRole().name().equals("FACULTY") && (course.getFaculty() == null || !course.getFaculty().getId().equals(me.getId()))) {
            return ResponseEntity.status(403).build();
        }

        Path baseDir = Paths.get(materialsPath).toAbsolutePath().normalize();
        Files.createDirectories(baseDir);

        String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String stored = UUID.randomUUID() + "_" + original;
        Path target = baseDir.resolve(stored);

        Files.copy(file.getInputStream(), target);

        StudyMaterial material = new StudyMaterial();
        material.setCourse(course);
        material.setUploadedBy(me);
        material.setTitle(title);
        material.setOriginalFileName(original);
        material.setStoredFileName(stored);
        material.setStoragePath(target.toString());
        material.setUploadedAt(LocalDateTime.now());

        StudyMaterial saved = studyMaterialService.save(material);

        enrollmentRepository.findByCourse_Id(courseId).forEach(e -> notificationService.create(
                e.getStudent(),
                "New material uploaded",
                "New material in " + course.getCourseName() + ": " + title,
                NotificationType.MATERIAL
        ));

        return ResponseEntity.ok(StudyMaterialDto.from(saved));
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Resource> download(@PathVariable Long id, Authentication authentication) throws MalformedURLException {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        StudyMaterial material = studyMaterialService.findById(id).orElseThrow();
        Course course = material.getCourse();

        boolean allowed = false;
        if (me.getRole().name().equals("STUDENT")) {
            allowed = enrollmentRepository.existsById(new EnrollmentId(me.getId(), course.getId()));
        } else if (me.getRole().name().equals("FACULTY")) {
            allowed = course.getFaculty() != null && course.getFaculty().getId().equals(me.getId());
        } else {
            allowed = true;
        }

        if (!allowed) {
            return ResponseEntity.status(403).build();
        }

        Path path = Path.of(material.getStoragePath());
        Resource resource = new UrlResource(path.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + material.getOriginalFileName() + "\"")
                .body(resource);
    }
}
