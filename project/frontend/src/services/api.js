
// Centralized function for communicating with the backend.
export async function apiRequest(endpoint, options = {}) {

    // Extract the JWT token and request configuration.
    const { token, headers, ...requestOptions } = options;

    // Prepare the HTTP headers.
    const requestHeaders = new Headers(headers);

    // Specify that the request contains JSON when needed.
    if (requestOptions.body) {
        requestHeaders.set("Content-Type", "application/json");
    }

    // Include the JWT token for authenticated requests.
    if (token) {
        requestHeaders.set("Authorization", `Bearer ${token}`);
    }

    // Send the HTTP request through the Vite proxy.
    const response = await fetch(endpoint, {
        ...requestOptions,
        headers: requestHeaders
    });

    // Handle unsuccessful HTTP responses.
    if (!response.ok) {

        const responseText = await response.text();

        let errorData = null;

        try {
            errorData = responseText
                ? JSON.parse(responseText)
                : null;
        } catch {
            errorData = null;
        }

        const error = new Error(
            errorData?.message ||
            `Request failed with status ${response.status}`
        );

        error.status = response.status;

        throw error;
    }

    // Handle responses without a body.
    if (response.status === 204) {
        return null;
    }

    // Read the response body as text first.
    const responseText = await response.text();

    // An empty successful response is valid.
    if (!responseText.trim()) {
        return null;
    }

    // Convert non-empty JSON responses into JavaScript objects.
    try {
        return JSON.parse(responseText);
    } catch {
        throw new Error("The server returned an invalid JSON response.");
    }
}
