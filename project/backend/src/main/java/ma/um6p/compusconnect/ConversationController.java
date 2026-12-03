
package ma.um6p.compusconnect;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    private final MessagingService messagingService;
    private final MessageService messageService;
    private final StudentRepository studentRepository;

    // Constructor injection.
    public ConversationController(
            MessagingService messagingService,
            MessageService messageService,
            StudentRepository studentRepository) {

        this.messagingService = messagingService;
        this.messageService = messageService;
        this.studentRepository = studentRepository;
    }

    // Create or retrieve a conversation with another student.
    @PostMapping("/{otherStudentId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ConversationResponse createConversation(
            @PathVariable Long otherStudentId,
            Authentication authentication) {

        Long studentId =
                getAuthenticatedStudentId(authentication);

        Conversation conversation =
                messagingService.createConversation(
                        studentId,
                        otherStudentId
                );

        // Calculate the unread message count.
        long unreadCount = messageService.countUnreadMessages(
                conversation.getConversationId(),
                studentId
        );

        return new ConversationResponse(
                conversation,
                unreadCount
        );
    }

    // Retrieve all conversations belonging to the current student.
    @GetMapping
    public List<ConversationResponse> getMyConversations(
            Authentication authentication) {

        Long studentId =
                getAuthenticatedStudentId(authentication);

        List<Conversation> conversations =
                messagingService.getStudentConversations(studentId);

        // Include the actual unread count for each conversation.
        return conversations.stream()
                .map(conversation -> {

                    long unreadCount =
                            messageService.countUnreadMessages(
                                    conversation.getConversationId(),
                                    studentId
                            );

                    return new ConversationResponse(
                            conversation,
                            unreadCount
                    );
                })
                .toList();
    }

    // Identify the authenticated student using the JWT email.
    private Long getAuthenticatedStudentId(
            Authentication authentication) {

        String email = authentication.getName();

        Student currentStudent =
                studentRepository.findByEmail(email);

        if (currentStudent == null) {
            throw new ResourceNotFoundException(
                    "Authenticated student not found."
            );
        }

        return currentStudent.getUserId();
    }
}
