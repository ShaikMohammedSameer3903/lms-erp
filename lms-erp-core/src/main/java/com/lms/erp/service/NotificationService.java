package com.lms.erp.service;

import com.lms.erp.event.NotificationCreatedEvent;
import com.lms.erp.model.Notification;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.NotificationType;
import com.lms.erp.repository.NotificationRepository;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final ApplicationEventPublisher eventPublisher;

    public Notification create(User user, String title, String message, NotificationType type) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setRead(false);
        n.setCreatedAt(LocalDateTime.now());
        Notification saved = notificationRepository.save(n);
        eventPublisher.publishEvent(new NotificationCreatedEvent(this, saved));
        return saved;
    }

    public List<Notification> myNotifications(Long userId) {
        return notificationRepository.findByUser_IdOrderByCreatedAtDesc(userId);
    }

    public Notification markRead(Notification notification) {
        notification.setRead(true);
        return notificationRepository.save(notification);
    }
}
