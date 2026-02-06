package com.lms.erp.chat.controller;

import com.lms.erp.chat.dto.ChatMessageDto;
import com.lms.erp.chat.dto.SendMessageRequest;
import com.lms.erp.chat.service.ChatService;
import com.lms.erp.model.User;
import com.lms.erp.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.security.core.Authentication;

@Controller
@RequiredArgsConstructor
public class ChatWsController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;
    private final UserRepository userRepository;

    @MessageMapping("/chat.send")
    public void send(@Valid @Payload SendMessageRequest request, Authentication authentication) {
        User sender = userRepository.findByEmail(authentication.getName()).orElseThrow();
        ChatMessageDto dto = chatService.send(sender.getId(), request.getRecipientId(), request.getContent());

        messagingTemplate.convertAndSendToUser(String.valueOf(dto.getRecipientId()), "/queue/messages", dto);
        messagingTemplate.convertAndSendToUser(String.valueOf(dto.getSenderId()), "/queue/messages", dto);
    }
}
