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

        const errorData = await response.json().catch(() => null);

        const error = new Error(
            errorData?.message ||
            `Request failed with status ${response.status}`
        );

        error.status = response.status;

        throw error;
    }

    // DELETE requests can return 204 No Content.
    if (response.status === 204) {
        return null;
    }

    // Convert the JSON response into a JavaScript object.
    return await response.json();
}