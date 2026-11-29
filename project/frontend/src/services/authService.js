// Import the centralized API request function.
import { apiRequest } from "./api";

// Authenticate a student using email and password.
export function login(email, password) {

    return apiRequest("/api/auth/login", {
        method: "POST",

        // Convert the credentials into JSON.
        body: JSON.stringify({
            email,
            password
        })
    });
}

// Retrieve the currently authenticated student's profile.
export function getCurrentUser(token) {

    return apiRequest("/api/students/me", {
        token
    });
}

// Update the authenticated student's profile.
export function updateProfile(profileData, token) {

    return apiRequest("/api/students/me", {
        method: "PUT",
        token,
        body: JSON.stringify(profileData)
    });
}