
package ma.um6p.compusconnect;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;
    private final StudentRepository studentRepository;

    // Constructor injection.
    public MessageService(
            MessageRepository messageRepository,
            ConversationRepository conversationRepository,
            StudentRepository studentRepository) {

        this.messageRepository = messageRepository;
        this.conversationRepository = conversationRepository;
        this.studentRepository = studentRepository;
    }

    // Send a message inside an existing conversation.
    @Transactional
    public Message sendMessage(
            Long conversationId,
            Long senderId,
            String content) {

        // Reject empty messages.
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException(
                    "Message content cannot be empty."
            );
        }

        // Enforce the maximum message length.
        if (content.trim().length() > 500) {
            throw new IllegalArgumentException(
                    "Messages cannot exceed 500 characters."
            );
        }

        // Retrieve the conversation and verify participation.
        Conversation conversation =
                verifyParticipation(conversationId, senderId);

        // Retrieve the sender.
        Student sender = studentRepository.findById(senderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Sender not found."
                        ));

        // Create the message.
        Message message = new Message();

        message.setConversation(conversation);
        message.setSender(sender);
        message.setContent(content.trim());

        // New messages are initially unread.
        message.setRead(false);

        return messageRepository.save(message);
    }

    // Retrieve all messages from a conversation.
    @Transactional(readOnly = true)
    public List<Message> getConversationMessages(
            Long conversationId,
            Long studentId) {

        // Prevent unauthorized access.
        verifyParticipation(conversationId, studentId);

        // Return messages in chronological order.
        return messageRepository
                .findByConversation_ConversationIdOrderBySentAtAsc(
                        conversationId
                );
    }

    // Mark received messages as read.
    @Transactional
    public void markConversationAsRead(
            Long conversationId,
            Long studentId) {

        // Only conversation participants can mark messages as read.
        verifyParticipation(conversationId, studentId);

        messageRepository.markMessagesAsRead(
                conversationId,
                studentId
        );
    }

    // Count unread messages received by a student.
    @Transactional(readOnly = true)
    public long countUnreadMessages(
            Long conversationId,
            Long studentId) {

        verifyParticipation(conversationId, studentId);

        return messageRepository.countUnreadMessages(
                conversationId,
                studentId
        );
    }

    // Shared helper method to verify conversation participation.
    private Conversation verifyParticipation(
            Long conversationId,
            Long studentId) {

        Conversation conversation = conversationRepository
                .findById(conversationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Conversation not found."
                        ));

        Long participant1Id =
                conversation.getParticipant1().getUserId();

        Long participant2Id =
                conversation.getParticipant2().getUserId();

        boolean isParticipant =
                studentId.equals(participant1Id)
                        || studentId.equals(participant2Id);

        if (!isParticipant) {
            throw new UnauthorizedActionException(
                    "You cannot access this conversation."
            );
        }

        return conversation;
    }
}
