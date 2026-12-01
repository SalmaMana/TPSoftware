
import { useState, useEffect } from "react";
import "./App.css";

import Navbar from "./components/Navbar";
import CampusInfo from "./pages/CampusInfo";
import SkillExchange from "./pages/SkillExchange";
import StudentProfile from "./pages/StudentProfile";

import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";

import AdminDashboard from "./AdminDashboard";

import {
    login,
    getCurrentUser
} from "./services/authService";

function App() {
    const [token, setToken] = useState(
        () => sessionStorage.getItem("token") || ""
    );

    const [currentUser, setCurrentUser] = useState(null);
    const [isLoadingUser, setIsLoadingUser] = useState(false);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loginError, setLoginError] = useState("");
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    // Retrieve the authenticated student's information.
    useEffect(() => {
        let cancelled = false;

        async function loadCurrentUser() {
            if (!token) {
                setCurrentUser(null);
                setIsLoadingUser(false);
                return;
            }

            setIsLoadingUser(true);
            setLoginError("");

            try {
                const user = await getCurrentUser(token);

                if (!cancelled) {
                    setCurrentUser(user);
                }
            } catch (error) {
                if (!cancelled) {
                    setCurrentUser(null);
                    setLoginError(
                        error.message || "Unable to retrieve your account."
                    );

                    sessionStorage.removeItem("token");
                    setToken("");
                }
            } finally {
                if (!cancelled) {
                    setIsLoadingUser(false);
                }
            }
        }

        loadCurrentUser();

        return () => {
            cancelled = true;
        };
    }, [token]);

    // Authenticate the student.
    async function handleLogin(event) {
        event.preventDefault();

        setLoginError("");
        setIsLoggingIn(true);

        try {
            const response = await login(email, password);

            if (!response || !response.token) {
                throw new Error(
                    "The server did not return an authentication token."
                );
            }

            sessionStorage.setItem("token", response.token);
            setToken(response.token);
            setPassword("");
        } catch (error) {
            setLoginError(
                error.message || "Login failed. Please check your credentials."
            );
        } finally {
            setIsLoggingIn(false);
        }
    }

    // Log out the current student.
    function handleLogout() {
        sessionStorage.removeItem("token");

        setToken("");
        setCurrentUser(null);

        setEmail("");
        setPassword("");
        setLoginError("");
    }

    // Synchronize the user information when the profile is updated.
    function handleProfileUpdated(updatedProfile) {
        setCurrentUser((previousUser) => ({
            ...previousUser,
            ...updatedProfile
        }));
    }

    // Display the admin dashboard for administrator accounts.
    if (currentUser?.administrator === true) {
    return (
        <AdminDashboard
            token={token}
            onLogout={handleLogout}
        />
    );
}

    return (
        <div className="app">
            <Navbar />

            <main id="home" className="hero">
                <h1>Your Campus, Your Community.</h1>

                <p>
                    Connect with students, exchange skills, discover campus
                    resources, and make university life easier.
                </p>

                <button
                    onClick={() => {
                        document.getElementById("student-exchange")?.scrollIntoView({
                            behavior: "smooth"
                        });
                    }}
                >
                    Explore CompusConnect
                </button>
            </main>

            <CampusInfo />

            {/* Skill Exchange receives both authentication values. */}
            {isLoadingUser ? (
                <section
                    id="student-exchange"
                    className="exchange-section"
                >
                    <h2>Student Exchange</h2>
                    <p>Loading your student account...</p>
                </section>
            ) : (
                <SkillExchange
                    token={token}
                    currentUser={currentUser}
                />
            )}

            <section id="about" className="about-section">
                <h2>About CompusConnect</h2>

                <p>
                    CompusConnect is designed to bring students together,
                    make campus resources easier to discover, and encourage
                    collaboration through sharing skills and opportunities.
                </p>
            </section>

            <section className="login-section">
                {token && currentUser ? (
                    <div>
                        <h2>
                            Welcome, {currentUser.fullName}!
                        </h2>

                        <p>Your student account is connected.</p>

                        <button onClick={handleLogout}>
                            Log Out
                        </button>
                    </div>
                ) : (
                    <div>
                        <h2>Student Login</h2>

                        <p>
                            Log in to access your student profile and
                            exchange skills with other students.
                        </p>

                        <form onSubmit={handleLogin}>
                            <div>
                                <label htmlFor="loginEmail">
                                    Email Address
                                </label>

                                <input
                                    id="loginEmail"
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="loginPassword">
                                    Password
                                </label>

                                <input
                                    id="loginPassword"
                                    type="password"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>

                            {loginError && (
                                <p role="alert">
                                    {loginError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={isLoggingIn}
                            >
                                {isLoggingIn ? "Logging in..." : "Log In"}
                            </button>
                        </form>
                    </div>
                )}
            </section>

            <StudentProfile
                token={token}
                onProfileUpdated={handleProfileUpdated}
            />

            <BackToTop />
            <Footer />
        </div>
    );
}

export default App;
