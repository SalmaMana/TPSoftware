
import { apiRequest } from "./api";

// Retrieve all reviews received by a student.
export function getStudentReviews(studentId, token) {
    return apiRequest(`/api/reviews/student/${studentId}`, {
        token
    });
}

// Retrieve all reviews written by the authenticated student.
export function getMyReviews(token) {
    return apiRequest("/api/reviews/my", {
        token
    });
}

// Submit a review for a completed skill exchange session.
export function createReview(reviewData, token) {
    return apiRequest("/api/reviews", {
        method: "POST",
        token,
        body: JSON.stringify(reviewData)
    });
}
