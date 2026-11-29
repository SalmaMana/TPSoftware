import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import SkillExchange from "./pages/SkillExchange";
import { login } from "./services/authService";
import "./index.css";
import "./exchange-preview.css";

function ExchangePreview() {

    // Store the authenticated student and JWT token.
    const [auth, setAuth] = useState(null);

    // Store the login form values.
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Manage loading and error states.
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Authenticate the student using the backend.
    async function handleLogin(e) {

        e.preventDefault();

        setLoading(true);
        setError("");

        try {

            // Send credentials to Spring Boot.
            const response = await login(email, password);

            // Store the authenticated student's information.
            setAuth({
                token: response.token,
                userId: response.userId,
                fullName: response.fullName,
                email: response.email
            });

            // Remove the password from React state.
            setPassword("");

        } catch (err) {

            // Display authentication or connection errors.
            setError(err.message || "Login failed.");

        } finally {

            setLoading(false);

        }
    }

    // Log out by clearing the authentication state.
    function handleLogout() {
        setAuth(null);
        setPassword("");
        setError("");
    }

    // Display the Student Exchange after authentication.
    if (auth) {

        return (
            <>
                {/* Temporary authentication header */}
                <div className="preview-auth-header">

                    <div>
                        <strong>{auth.fullName}</strong>
                        <span>{auth.email}</span>
                    </div>

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                </div>

                {/* Pass authentication information to Student Exchange */}
                <SkillExchange
                    token={auth.token}
                    currentUser={{
                        userId: auth.userId,
                        fullName: auth.fullName,
                        email: auth.email
                    }}
                />
            </>
        );
    }

    // Display the temporary login form.
    return (

        <div className="preview-login-page">

            <div className="preview-login-card">

                <span className="preview-login-label">
                    COMPUSCONNECT
                </span>

                <h1>Welcome Back</h1>

                <p>
                    Sign in to access Student Exchange.
                </p>

                {/* Login form */}
                <form onSubmit={handleLogin}>

                    <label htmlFor="preview-email">
                        Email
                    </label>

                    <input
                        id="preview-email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="preview-password">
                        Password
                    </label>

                    <input
                        id="preview-password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {/* Display authentication errors */}
                    {error && (
                        <p className="preview-login-error" role="alert">
                            {error}
                        </p>
                    )}

                    {/* Disable the button during authentication */}
                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>

                <small>
                    Temporary Student Exchange preview
                </small>

            </div>

        </div>
    );
}

// Render the independent preview application.
ReactDOM.createRoot(
    document.getElementById("root")
).render(
    <React.StrictMode>
        <ExchangePreview />
    </React.StrictMode>
);