package com.lms.erp.chat.controller;

import com.lms.erp.chat.dto.ChatMessageDto;
import com.lms.erp.chat.dto.SendMessageRequest;
import com.lms.erp.chat.service.ChatService;
import com.lms.erp.model.User;
import com.lms.erp.repository.UserRepository;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatRestController {

    private final ChatService chatService;
    private final UserRepository userRepository;

    @PostMapping("/send")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ChatMessageDto> send(@Valid @RequestBody SendMessageRequest request, Authentication authentication) {
        User sender = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(chatService.send(sender.getId(), request.getRecipientId(), request.getContent()));
    }

    @GetMapping("/conversation/{otherUserId}")
    @PreAuthorize("hasAnyRole('STUDENT','FACULTY','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<ChatMessageDto>> conversation(@PathVariable Long otherUserId, Authentication authentication) {
        User me = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(chatService.getConversation(me.getId(), otherUserId));
    }
}
