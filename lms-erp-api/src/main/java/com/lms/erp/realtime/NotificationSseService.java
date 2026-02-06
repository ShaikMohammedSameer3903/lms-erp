package com.lms.erp.realtime;

import com.lms.erp.dto.notification.NotificationDto;
import com.lms.erp.event.NotificationCreatedEvent;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Service
@RequiredArgsConstructor
public class NotificationSseService {

    private final Map<Long, List<SseEmitter>> emitters = new ConcurrentHashMap<>();

    public SseEmitter connect(Long userId) {
        SseEmitter emitter = new SseEmitter(0L);
        emitters.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        emitter.onCompletion(() -> remove(userId, emitter));
        emitter.onTimeout(() -> remove(userId, emitter));
        emitter.onError((ex) -> remove(userId, emitter));

        try {
            emitter.send(SseEmitter.event().name("ready").data("ok"));
        } catch (IOException ignored) {
        }

        return emitter;
    }

    private void remove(Long userId, SseEmitter emitter) {
        List<SseEmitter> list = emitters.get(userId);
        if (list != null) {
            list.remove(emitter);
        }
    }

    @EventListener
    public void onNotificationCreated(NotificationCreatedEvent event) {
        Long userId = event.getNotification().getUser() == null ? null : event.getNotification().getUser().getId();
        if (userId == null) return;

        List<SseEmitter> list = emitters.get(userId);
        if (list == null || list.isEmpty()) return;

        NotificationDto dto = NotificationDto.from(event.getNotification());
        for (SseEmitter emitter : list) {
            try {
                emitter.send(SseEmitter.event().name("notification").data(dto));
            } catch (IOException ex) {
                remove(userId, emitter);
            }
        }
    }
}
