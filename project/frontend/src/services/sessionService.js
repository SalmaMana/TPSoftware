import { apiRequest } from "./api";

// Retrieve all sessions belonging to the authenticated student.
export function getMySessions(token) {
    return apiRequest("/api/sessions", { token });
}

// Retrieve a specific session.
export function getSession(sessionId, token) {
    return apiRequest(`/api/sessions/${sessionId}`, { token });
}

// Propose a session to another student.
export function proposeSession(sessionData, token) {
    return apiRequest("/api/sessions", {
        method: "POST",
        token,
        body: JSON.stringify(sessionData)
    });
}

// Complete an accepted session.
export function completeSession(sessionId, token) {
    return apiRequest(`/api/sessions/${sessionId}/complete`, {
        method: "PATCH",
        token
    });
}
// Accept an incoming session proposal.
export function acceptSession(sessionId, token) {
    return apiRequest(`/api/sessions/${sessionId}/accept`, {
        method: "PATCH",
        token
    });
}

// Reject an incoming session proposal.
export function rejectSession(sessionId, token) {
    return apiRequest(`/api/sessions/${sessionId}/reject`, {
        method: "PATCH",
        token
    });
}

 // Cancel a session.
export function cancelSession(sessionId, token) {
    return apiRequest(`/api/sessions/${sessionId}/cancel`, {
        method: "PATCH",
        token
    });
}
