
import { apiRequest } from "./api";

// Report an inappropriate publication.
export function reportPost(postId, reason, token) {
    return apiRequest("/api/reports", {
        method: "POST",
        token,
        body: JSON.stringify({
            postId: postId,
            studentId: null,
            reason: reason
        })
    });
}

// Report inappropriate student behaviour.
export function reportStudent(studentId, reason, token) {
    return apiRequest("/api/reports", {
        method: "POST",
        token,
        body: JSON.stringify({
            postId: null,
            studentId: studentId,
            reason: reason
        })
    });
}
