
import { useState, useEffect } from "react";

import {
    ArrowUpRight,
    BookOpen,
    HeartHandshake,
    GraduationCap,
    LockKeyhole,
    Landmark,
    Mail,
    Eye,
    EyeOff,
    LogOut,
    LoaderCircle
} from "lucide-react";

import "./App.css";
import "./PremiumApp.css";

import Navbar from "./components/Navbar";
import PremiumHero from "./components/PremiumHero";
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

    // ==========================================
    // AUTHENTICATION STATE
    // ==========================================

    const [token, setToken] = useState(
        () => sessionStorage.getItem("token") || ""
    );

    const [currentUser, setCurrentUser] = useState(null);
    const [isLoadingUser, setIsLoadingUser] = useState(false);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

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
                        error.message ||
                        "Unable to retrieve your account."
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

    // ==========================================
    // LOGIN AND LOGOUT
    // ==========================================

    async function handleLogin(event) {

        event.preventDefault();

        if (isLoggingIn) return;

        setLoginError("");
        setIsLoggingIn(true);

        try {

            const response = await login(
                email.trim(),
                password
            );

            if (!response || !response.token) {
                throw new Error(
                    "The server did not return an authentication token."
                );
            }

            sessionStorage.setItem(
                "token",
                response.token
            );

            setToken(response.token);
            setPassword("");
            setShowPassword(false);

        } catch (error) {

            setLoginError(
                error.message ||
                "Login failed. Please check your credentials."
            );

        } finally {

            setIsLoggingIn(false);
        }
    }

    function handleLogout() {

        sessionStorage.removeItem("token");

        setToken("");
        setCurrentUser(null);

        setEmail("");
        setPassword("");
        setShowPassword(false);
        setLoginError("");
    }

    // Synchronize the student information after editing.
    function handleProfileUpdated(updatedProfile) {

        setCurrentUser(previousUser => ({
            ...previousUser,
            ...updatedProfile
        }));
    }

    // Administrator accounts have their own interface.
    if (currentUser?.administrator === true) {

        return (
            <AdminDashboard
                token={token}
                onLogout={handleLogout}
            />
        );
    }

    // Generate initials for the authenticated student.
    const initials = (currentUser?.fullName || "Student")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("") || "S";

    return (

        <div className="app">

            <a href="#main-content" className="cc-skip-link">
    Skip to content
</a>
<Navbar />

            <main id="main-content" tabIndex={-1}>

                {/* ======================================
                    PANORAMIC HOMEPAGE
                ====================================== */}

                <PremiumHero />

                {/* ======================================
                    CAMPUS COLLECTION
                ====================================== */}

                <CampusInfo />

                {/* ======================================
                    KNOWLEDGE EXCHANGE
                ====================================== */}

                {isLoadingUser ? (

                    <section
                        id="student-exchange"
                        className="exchange-section exchange-premium"
                    >
                        <h2>Student Exchange</h2>

                        <p role="status">
                            Loading your student account...
                        </p>
                    </section>

                ) : (

                    <SkillExchange
                        token={token}
                        currentUser={currentUser}
                    />

                )}

                {/* ======================================
                    OUR PHILOSOPHY
                ====================================== */}

                <section
                    id="about"
                    className="premium-about"
                >

                    <div className="premium-about-content">

                        <span className="cc-eyebrow">
                            03 — OUR PHILOSOPHY
                        </span>

                        <h2>
                            Great minds grow
                            <em>together.</em>
                        </h2>

                        <div className="premium-about-divider" />

                        <p>
                            University is about more than
                            lectures, deadlines and degrees.
                            It is about the people we meet,
                            the ideas we discover and the
                            experiences that shape us.
                        </p>

                        <p>
                            CompusConnect brings these
                            possibilities into one meaningful
                            digital space, designed by
                            students, for students.
                        </p>

                        <a
                            href="#student-exchange"
                            className="premium-about-link"
                        >
                            Be part of the community

                            <ArrowUpRight
                                size={18}
                                strokeWidth={1.5}
                            />
                        </a>

                    </div>

                    <div className="premium-about-values">

                        <article className="premium-value">

                            <div className="premium-value-icon">
                                <BookOpen
                                    size={26}
                                    strokeWidth={1.3}
                                />
                            </div>

                            <div>

                                <span>01 / KNOWLEDGE</span>

                                <h3>Learn without limits.</h3>

                                <p>
                                    Discover resources and learn
                                    from the people around you.
                                </p>

                            </div>

                        </article>

                        <article className="premium-value">

                            <div className="premium-value-icon">
                                <HeartHandshake
                                    size={26}
                                    strokeWidth={1.3}
                                />
                            </div>

                            <div>

                                <span>02 / CONNECTION</span>

                                <h3>Give and grow.</h3>

                                <p>
                                    Share your talents while
                                    discovering new perspectives.
                                </p>

                            </div>

                        </article>

                        <article className="premium-value">

                            <div className="premium-value-icon">
                                <GraduationCap
                                    size={26}
                                    strokeWidth={1.3}
                                />
                            </div>

                            <div>

                                <span>03 / BELONGING</span>

                                <h3>Make campus yours.</h3>

                                <p>
                                    Create a richer and more
                                    connected university experience.
                                </p>

                            </div>

                        </article>

                    </div>

                </section>

                {/* ======================================
                    PREMIUM MEMBER ACCESS
                ====================================== */}

                <section
                    id="account"
                    className="premium-account-section"
                >

                    <div className="premium-account">

                        {/* Editorial introduction */}
                        <div className="premium-account-intro">

                            <div className="premium-account-brand">

                                <Landmark
                                    size={35}
                                    strokeWidth={1.2}
                                />

                                <span>CompusConnect.</span>

                            </div>

                            <span className="premium-account-eyebrow">
                                YOUR PERSONAL SPACE
                            </span>

                            <h2>
                                Your journey
                                <em>starts here.</em>
                            </h2>

                            <p>
                                A community of curious minds.
                                A world of possibilities.
                                Discover a more meaningful
                                university experience.
                            </p>

                            <div className="premium-account-image">

                                <img
                                    src={`${import.meta.env.BASE_URL}images/campus/hero.png`}
                                    alt="Architecture of UM6P Rabat campus"
                                    loading="lazy"
                                />

                                <div className="premium-account-image-label">
                                    UM6P — RABAT
                                </div>

                            </div>

                            <div className="premium-account-note">

                                <LockKeyhole
                                    size={17}
                                    strokeWidth={1.5}
                                />

                                <span>
                                    Private access to your student account
                                </span>

                            </div>

                        </div>

                        {/* Authentication panel */}
                        <div className="premium-account-form">

                            {isLoadingUser || (token && !currentUser) ? (

                                <div
                                    className="premium-account-loading"
                                    role="status"
                                >

                                    <LoaderCircle
                                        size={32}
                                        className="premium-login-spinner"
                                    />

                                    <p>
                                        Connecting to your personal space...
                                    </p>

                                </div>

                            ) : token && currentUser ? (

                                /* Authenticated welcome panel */

                                <div className="premium-account-welcome">

                                    <div className="premium-account-avatar">
                                        {initials}
                                    </div>

                                    <span className="cc-eyebrow">
                                        YOUR COMMUNITY
                                    </span>

                                    <h2>
                                        Welcome back,
                                        <em>{currentUser.fullName}.</em>
                                    </h2>

                                    <p>
                                        Your student account is connected.
                                        Your next opportunity awaits.
                                    </p>

                                    <a
                                        href="#profile"
                                        className="premium-login-button"
                                    >

                                        View my profile

                                        <ArrowUpRight size={19} />

                                    </a>

                                    <a
                                        href="#student-exchange"
                                        className="premium-account-secondary"
                                    >

                                        Explore Skill Exchange

                                        <ArrowUpRight size={17} />

                                    </a>

                                    <button
                                        type="button"
                                        className="premium-logout-button"
                                        onClick={handleLogout}
                                    >

                                        <LogOut
                                            size={17}
                                            strokeWidth={1.5}
                                        />

                                        Log out

                                    </button>

                                </div>

                            ) : (

                                /* Login form */

                                <>

                                    <span className="cc-eyebrow">
                                        MEMBER ACCESS
                                    </span>

                                    <h2>Welcome back.</h2>

                                    <p>
                                        Sign in to continue your
                                        CompusConnect experience.
                                    </p>

                                    <form onSubmit={handleLogin}>

                                        {/* Email address */}

                                        <div className="premium-form-field">

                                            <label htmlFor="loginEmail">
                                                Email address
                                            </label>

                                            <div className="premium-input-wrapper">

                                                <Mail
                                                    size={19}
                                                    strokeWidth={1.5}
                                                />

                                                <input
                                                    id="loginEmail"
                                                    type="email"
                                                    autoComplete="username"
                                                    placeholder="Enter your email"
                                                    value={email}
                                                    onChange={event =>
                                                        setEmail(event.target.value)
                                                    }
                                                    disabled={isLoggingIn}
                                                    required
                                                />

                                            </div>

                                        </div>

                                        {/* Password */}

                                        <div className="premium-form-field">

                                            <label htmlFor="loginPassword">
                                                Password
                                            </label>

                                            <div className="premium-input-wrapper">

                                                <LockKeyhole
                                                    size={19}
                                                    strokeWidth={1.5}
                                                />

                                                <input
                                                    id="loginPassword"
                                                    type={
                                                        showPassword
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    autoComplete="current-password"
                                                    placeholder="Enter your password"
                                                    value={password}
                                                    onChange={event =>
                                                        setPassword(event.target.value)
                                                    }
                                                    disabled={isLoggingIn}
                                                    required
                                                />

                                                <button
                                                    type="button"
                                                    className="premium-password-toggle"
                                                    onClick={() =>
                                                        setShowPassword(previous => !previous)
                                                    }
                                                    aria-label={
                                                        showPassword
                                                            ? "Hide password"
                                                            : "Show password"
                                                    }
                                                    disabled={isLoggingIn}
                                                >

                                                    {showPassword
                                                        ? <EyeOff size={19} />
                                                        : <Eye size={19} />
                                                    }

                                                </button>

                                            </div>

                                        </div>

                                        {/* Authentication error */}

                                        {loginError && (

                                            <p
                                                className="premium-login-error"
                                                role="alert"
                                            >
                                                {loginError}
                                            </p>

                                        )}

                                        {/* Submit login */}

                                        <button
                                            type="submit"
                                            className="premium-login-button"
                                            disabled={isLoggingIn}
                                        >

                                            {isLoggingIn
                                                ? "Signing in..."
                                                : "Enter your space"}

                                            {isLoggingIn
                                                ? (
                                                    <LoaderCircle
                                                        size={20}
                                                        className="premium-login-spinner"
                                                    />
                                                ) : (
                                                    <ArrowUpRight
                                                        size={20}
                                                        strokeWidth={1.5}
                                                    />
                                                )
                                            }

                                        </button>

                                    </form>

                                    <div className="premium-login-footer">
                                        Made for students, by students.
                                    </div>

                                </>

                            )}

                        </div>

                    </div>

                </section>

                {/* ======================================
                    STUDENT PROFILE
                ====================================== */}

                <StudentProfile
                    token={token}
                    onProfileUpdated={handleProfileUpdated}
                />

            </main>

            <BackToTop />

            <Footer />

        </div>
    );
}

export default App;

