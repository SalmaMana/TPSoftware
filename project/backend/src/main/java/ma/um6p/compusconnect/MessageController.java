
package ma.um6p.compusconnect;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/api/conversations/{conversationId}/messages")
public class MessageController {

    private final MessageService messageService;
    private final StudentRepository studentRepository;

    // Constructor injection.
    public MessageController(
            MessageService messageService,
            StudentRepository studentRepository) {

        this.messageService = messageService;
        this.studentRepository = studentRepository;
    }

    // Send a message inside a conversation.
    @PostMapping
    public MessageResponse sendMessage(
            @PathVariable Long conversationId,
            @RequestBody SendMessageRequest request,
            Authentication authentication) {

        Long studentId = getAuthenticatedStudentId(authentication);

        Message message = messageService.sendMessage(
                conversationId,
                studentId,
                request.getContent()
        );

        return new MessageResponse(message);
    }

    // Retrieve all messages belonging to a conversation.
    @GetMapping
    public List<MessageResponse> getMessages(
            @PathVariable Long conversationId,
            Authentication authentication) {

        Long studentId = getAuthenticatedStudentId(authentication);

        List<Message> messages =
                messageService.getConversationMessages(
                        conversationId,
                        studentId
                );

        return messages.stream()
                .map(MessageResponse::new)
                .toList();
    }

    // Mark received messages as read.
    @PutMapping("/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markConversationAsRead(
            @PathVariable Long conversationId,
            Authentication authentication) {

        Long studentId = getAuthenticatedStudentId(authentication);

        messageService.markConversationAsRead(
                conversationId,
                studentId
        );
    }

    // Retrieve the authenticated student's ID using the JWT email.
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
