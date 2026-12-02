
import { apiRequest } from "./api";

// ===============================
// STUDENT MANAGEMENT
// ===============================

// Retrieve all students.
export async function getAdminStudents(token) {
    return apiRequest("/api/admin/students", {
        method: "GET",
        token
    });
}

// Suspend a student account.
export async function suspendStudent(token, studentId) {
    return apiRequest(`/api/admin/students/${studentId}/suspend`, {
        method: "PATCH",
        token
    });
}

// Reactivate a suspended student account.
export async function activateStudent(token, studentId) {
    return apiRequest(`/api/admin/students/${studentId}/activate`, {
        method: "PATCH",
        token
    });
}

// ===============================
// SKILL POSTS MANAGEMENT
// ===============================

// Retrieve all skill posts.
export async function getAdminPosts(token) {
    return apiRequest("/api/admin/posts", {
        method: "GET",
        token
    });
}

// Delete an inappropriate skill post.
export async function deleteAdminPost(token, postId) {
    return apiRequest(`/api/admin/posts/${postId}`, {
        method: "DELETE",
        token
    });
}
