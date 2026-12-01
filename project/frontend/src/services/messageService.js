
import { apiRequest } from "./api";

// Create a conversation with another student.
// If the conversation already exists,
// the backend returns the existing conversation.
export function createConversation(otherStudentId, token) {

    return apiRequest(
        `/api/conversations/${otherStudentId}`,
        {
            method: "POST",
            token
        }
    );
}

// Retrieve all conversations of the authenticated student.
export function getMyConversations(token) {

    return apiRequest("/api/conversations", {
        token
    });
}

// Retrieve all messages belonging to a conversation.
export function getMessages(conversationId, token) {

    return apiRequest(
        `/api/conversations/${conversationId}/messages`,
        {
            token
        }
    );
}

// Send a new message inside an existing conversation.
export function sendMessage(conversationId, content, token) {

    return apiRequest(
        `/api/conversations/${conversationId}/messages`,
        {
            method: "POST",
            token,
            body: JSON.stringify({
                content
            })
        }
    );
}

// Mark a conversation as read for the authenticated student.
export function markConversationAsRead(conversationId, token) {

    return apiRequest(
        `/api/conversations/${conversationId}/messages/read`,
        {
            method: "PUT",
            token
        }
    );
}
