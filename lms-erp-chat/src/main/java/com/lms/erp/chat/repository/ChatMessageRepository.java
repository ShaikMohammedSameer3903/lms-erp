package com.lms.erp.chat.repository;

import com.lms.erp.chat.model.ChatMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("select m from ChatMessage m where (m.sender.id = :u1 and m.recipient.id = :u2) or (m.sender.id = :u2 and m.recipient.id = :u1) order by m.sentAt asc")
    List<ChatMessage> findConversation(@Param("u1") Long user1, @Param("u2") Long user2);
}
