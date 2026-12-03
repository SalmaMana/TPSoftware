
import { apiRequest } from "./api";

// =====================================================
// 1. STUDENTS MANAGEMENT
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
// 2. SKILL POSTS MANAGEMENT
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
// 3. REPORTS MANAGEMENT
// =====================================================

// Retrieve all community reports.
export function getAdminReports(token) {
    return apiRequest("/api/admin/reports", {
        method: "GET",
        token,
    });
}

// Mark a report as resolved.
// The backend identifies the administrator using the JWT.
export function resolveAdminReport(token, reportId) {
    return apiRequest(
        `/api/admin/reports/${reportId}/resolve`,
        {
            method: "PATCH",
            token,
        }
    );
}


// =====================================================
// 4. CAMPUS INFORMATION MANAGEMENT
// =====================================================

// Retrieve all campus resources.
//
// We reuse the existing campus information endpoint
// because administrators and students access the same
// campus resource database.
export function getAdminCampusInfo(token) {
    return apiRequest("/api/campus-info", {
        method: "GET",
        token,
    });
}


// Retrieve a specific campus resource by its ID.
export function getAdminCampusInfoById(token, resourceId) {
    return apiRequest(
        `/api/campus-info/${resourceId}`,
        {
            method: "GET",
            token,
        }
    );
}


// Create a new campus resource.
//
// resourceData contains:
// - title
// - description
// - category
// - location
// - openingHours
// - contactInfo
// - websiteUrl
//
// JSON.stringify converts the JavaScript object
// into JSON that Spring Boot can deserialize
// into CampusInfoRequest.
export function createAdminCampusInfo(token, resourceData) {
    return apiRequest("/api/admin/campus-info", {
        method: "POST",
        token,
        body: JSON.stringify(resourceData),
    });
}


// Update an existing campus resource.
//
// The resource ID identifies which database record
// must be modified.
//
// PUT sends the complete updated resource information.
export function updateAdminCampusInfo(
    token,
    resourceId,
    resourceData
) {
    return apiRequest(
        `/api/admin/campus-info/${resourceId}`,
        {
            method: "PUT",
            token,
            body: JSON.stringify(resourceData),
        }
    );
}


// Permanently delete a campus resource.
//
// The frontend will display a confirmation dialog
// before calling this function.
export function deleteAdminCampusInfo(token, resourceId) {
    return apiRequest(
        `/api/admin/campus-info/${resourceId}`,
        {
            method: "DELETE",
            token,
        }
    );
}
