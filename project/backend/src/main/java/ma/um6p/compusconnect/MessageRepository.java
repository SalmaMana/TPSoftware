
package ma.um6p.compusconnect;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository
        extends JpaRepository<Message, Long> {

    // Retrieve messages in chronological order.
    List<Message> findByConversation_ConversationIdOrderBySentAtAsc(
            Long conversationId
    );

    // Count unread messages received by the current student.
    @Query("""
        SELECT COUNT(m)
        FROM Message m
        WHERE m.conversation.conversationId = :conversationId
        AND m.sender.userId <> :studentId
        AND m.read = false
        """)
    long countUnreadMessages(
            @Param("conversationId") Long conversationId,
            @Param("studentId") Long studentId
    );

    // Mark received messages as read.
    @Modifying
    @Query("""
        UPDATE Message m
        SET m.read = true
        WHERE m.conversation.conversationId = :conversationId
        AND m.sender.userId <> :studentId
        AND m.read = false
        """)
    int markMessagesAsRead(
            @Param("conversationId") Long conversationId,
            @Param("studentId") Long studentId
    );
}
