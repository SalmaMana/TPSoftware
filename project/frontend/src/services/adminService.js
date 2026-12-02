
import { apiRequest } from "./api";

// =====================================================
// STUDENTS MANAGEMENT
// =====================================================

// Retrieve all registered students.
export function getAdminStudents(token) {
    return apiRequest("/api/admin/students", {
        method: "GET",
        token,
    });
}

// Suspend a student account.
export function suspendStudent(token, studentId) {
    return apiRequest(
        `/api/admin/students/${studentId}/suspend`,
        {
            method: "PATCH",
            token,
        }
    );
}

// Reactivate a suspended student account.
export function activateStudent(token, studentId) {
    return apiRequest(
        `/api/admin/students/${studentId}/activate`,
        {
            method: "PATCH",
            token,
        }
    );
}

// =====================================================
// SKILL POSTS MANAGEMENT
// =====================================================

// Retrieve all skill publications.
export function getAdminPosts(token) {
    return apiRequest("/api/admin/posts", {
        method: "GET",
        token,
    });
}

// Permanently remove a publication.
export function deleteAdminPost(token, postId) {
    return apiRequest(`/api/admin/posts/${postId}`, {
        method: "DELETE",
        token,
    });
}

// =====================================================
// REPORTS MANAGEMENT
// =====================================================

// Retrieve all reports submitted by students.
// Includes both pending and resolved reports.
export function getAdminReports(token) {
    return apiRequest("/api/admin/reports", {
        method: "GET",
        token,
    });
}

// Mark a report as resolved.
// The backend automatically identifies the administrator
// using the authentication token.
export function resolveAdminReport(token, reportId) {
    return apiRequest(
        `/api/admin/reports/${reportId}/resolve`,
        {
            method: "PATCH",
            token,
        }
    );
}
