
import { apiRequest } from "./api";

// Retrieve the profile of the currently authenticated student.
export function getMyProfile(token) {
    return apiRequest("/api/students/me", {
        method: "GET",
        token
    });
}

// Update the currently authenticated student's profile.
export function updateMyProfile(profileData, token) {
    return apiRequest("/api/students/me", {
        method: "PUT",
        token,
        body: JSON.stringify(profileData)
    });
}
