package com.lms.erp.controller;

import com.lms.erp.dto.notification.NotificationDto;
import com.lms.erp.model.Notification;
import com.lms.erp.model.User;
import com.lms.erp.repository.NotificationRepository;
import com.lms.erp.repository.UserRepository;
import com.lms.erp.service.NotificationService;
import com.lms.erp.realtime.NotificationSseService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationSseService notificationSseService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','FINANCE','SUPER_ADMIN')")
    public ResponseEntity<List<NotificationDto>> my(Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(notificationService.myNotifications(me.getId()).stream().map(NotificationDto::from).toList());
    }

    @GetMapping(value = "/me/stream", produces = "text/event-stream")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','FINANCE','SUPER_ADMIN')")
    public SseEmitter stream(Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return notificationSseService.connect(me.getId());
    }

    @PutMapping("/{id}/read")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','FINANCE','SUPER_ADMIN')")
    public ResponseEntity<NotificationDto> markRead(@PathVariable Long id, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Notification n = notificationRepository.findById(id).orElseThrow();
        if (!n.getUser().getId().equals(me.getId())) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(NotificationDto.from(notificationService.markRead(n)));
    }
}
