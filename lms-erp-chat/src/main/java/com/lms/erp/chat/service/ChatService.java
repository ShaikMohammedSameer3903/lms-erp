package com.lms.erp.chat.service;

import com.lms.erp.chat.dto.ChatMessageDto;
import com.lms.erp.chat.model.ChatMessage;
import com.lms.erp.chat.repository.ChatMessageRepository;
import com.lms.erp.model.User;
import com.lms.erp.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    @Transactional
    public ChatMessageDto send(Long senderId, Long recipientId, String content) {
        User sender = userRepository.findById(senderId).orElseThrow();
        User recipient = userRepository.findById(recipientId).orElseThrow();

        ChatMessage message = new ChatMessage();
        message.setSender(sender);
        message.setRecipient(recipient);
        message.setContent(content);
        message.setSentAt(LocalDateTime.now());

        ChatMessage saved = chatMessageRepository.save(message);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ChatMessageDto> getConversation(Long user1, Long user2) {
        return chatMessageRepository.findConversation(user1, user2).stream().map(this::toDto).toList();
    }

    private ChatMessageDto toDto(ChatMessage m) {
        return new ChatMessageDto(
                m.getId(),
                m.getSender().getId(),
                m.getRecipient().getId(),
                m.getContent(),
                m.getSentAt()
        );
    }
}
