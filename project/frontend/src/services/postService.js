import { apiRequest } from "./api";

// Retrieve all posts.
export function getAllPosts(token) {
    return apiRequest("/api/posts", {
        token
    });
}

// Retrieve a specific post.
export function getPostById(postId, token) {
    return apiRequest(`/api/posts/${postId}`, {
        token
    });
}

// Create a new post.
export function createPost(postData, token) {
    return apiRequest("/api/posts", {
        method: "POST",
        token,
        body: JSON.stringify(postData)
    });
}

// Update an existing post.
export function updatePost(postId, postData, token) {
    return apiRequest(`/api/posts/${postId}`, {
        method: "PUT",
        token,
        body: JSON.stringify(postData)
    });
}

// Delete a post.
export function deletePost(postId, token) {
    return apiRequest(`/api/posts/${postId}`, {
        method: "DELETE",
        token
    });
}

// Search posts using optional filters.
export function searchPosts(filters, token) {

    const params = new URLSearchParams();

    // Add the post type when a specific type is selected.
    if (filters.type && filters.type !== "ALL") {
        params.set("type", filters.type);
    }

    // Add the category when provided.
    if (filters.category) {
        params.set("category", filters.category);
    }

    // Add the search keyword when provided.
    if (filters.keyword?.trim()) {
        params.set("keyword", filters.keyword.trim());
    }

    const query = params.toString();

    return apiRequest(
        `/api/posts/search-filters${query ? `?${query}` : ""}`,
        { token }
    );
}

// Retrieve potential matches from the backend.
export function getMatches(postId, token) {
    return apiRequest(`/api/matching/posts/${postId}`, {
        token
    });
}