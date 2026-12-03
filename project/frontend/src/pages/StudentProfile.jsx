
import { useState, useEffect } from "react";
import {
    getCurrentUser,
    updateProfile
} from "../services/authService";

import "./StudentProfile.css";
import "./PremiumProfile.css";

import {
    UserRound,
    BookOpen,
    CalendarDays,
    Star,
    Pencil,
    ArrowUpRight
} from "lucide-react";
import MySkillExchangePosts from "../components/MySkillExchangePosts";
import MySessions from "../components/MySessions";
import StudentReviews from "../components/StudentReviews";

const initialProfile = {
    userId: "",
    fullName: "",
    email: "",
    universityId: "",
    major: "",
    averageRating: null
};

function StudentProfile({ token, onProfileUpdated }) {
    const [profile, setProfile] = useState(initialProfile);
    const [formData, setFormData] = useState(initialProfile);

    const [isEditing, setIsEditing] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [reloadKey, setReloadKey] = useState(0);
    const [reviewRefreshKey, setReviewRefreshKey] = useState(0);

    // Load the authenticated student's profile.
    useEffect(() => {
        let cancelled = false;

        async function loadProfile() {
            if (!token) {
                setProfile(initialProfile);
                setFormData(initialProfile);
                setIsLoading(false);
                setError("");
                return;
            }

            try {
                setIsLoading(true);
                setError("");
                setMessage("");

                const data = await getCurrentUser(token);

                if (!data || typeof data !== "object") {
                    throw new Error("Invalid profile response.");
                }

                if (!cancelled) {
                    setProfile({
                        ...initialProfile,
                        ...data
                    });

                    setFormData({
                        ...initialProfile,
                        ...data
                    });
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load your profile.");
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, [token, reloadKey]);

    // Refresh profile information and received reviews
    // after a review has been submitted.
    function handleReviewSubmitted() {
        setReloadKey((previous) => previous + 1);
        setReviewRefreshKey((previous) => previous + 1);
        setMessage("Your review has been submitted successfully.");
        setError("");
    }

    // Retry loading the profile.
    function handleRetry() {
        setError("");
        setMessage("");
        setIsEditing(false);
        setReloadKey((previous) => previous + 1);
    }

    // Update form fields.
    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setMessage("");
        setError("");
    }

    // Enter edit mode.
    function handleEdit() {
        setActiveTab("overview");
        setFormData({ ...profile });
        setIsEditing(true);
        setMessage("");
        setError("");
    }

    // Cancel editing.
    function handleCancel() {
        setFormData({ ...profile });
        setIsEditing(false);
        setMessage("");
        setError("");
    }

    // Validate and save profile changes.
    async function handleSave(event) {
        event.preventDefault();

        const cleanedFullName = (formData.fullName || "").trim();
        const cleanedMajor = (formData.major || "").trim();

        if (!cleanedFullName) {
            setError("Full name cannot be empty.");
            return;
        }

        if (cleanedFullName.length > 100 || cleanedMajor.length > 100) {
            setError("Fields cannot exceed 100 characters.");
            return;
        }

        const hasChanges =
            cleanedFullName !== (profile.fullName || "").trim() ||
            cleanedMajor !== (profile.major || "").trim();

        if (!hasChanges) {
            setIsEditing(false);
            setMessage("No changes were made.");
            setError("");
            return;
        }

        try {
            setIsSaving(true);
            setError("");
            setMessage("");

            const updatedProfile = await updateProfile(
                {
                    fullName: cleanedFullName,
                    major: cleanedMajor
                },
                token
            );

            if (!updatedProfile || typeof updatedProfile !== "object") {
                throw new Error("Invalid profile update response.");
            }

            const mergedProfile = {
                ...profile,
                ...updatedProfile
            };

            setProfile(mergedProfile);
            setFormData(mergedProfile);

            // Notify App.jsx so the welcome message is updated too.
            if (onProfileUpdated) {
                onProfileUpdated(mergedProfile);
            }

            setIsEditing(false);
            setMessage("Your profile has been updated successfully.");
        } catch (err) {
            setError(err.message || "Unable to update your profile.");
        } finally {
            setIsSaving(false);
        }
    }

    // Calculate profile completeness.
    const completionFields = [
        profile.fullName,
        profile.email,
        profile.universityId,
        profile.major
    ];

    const completedFields = completionFields.filter(
        (field) => field && String(field).trim() !== ""
    ).length;

    const completionPercentage = Math.round(
        (completedFields / completionFields.length) * 100
    );

    const fullName = profile.fullName || "Your Name";

    const rating =
        profile.averageRating != null &&
        !Number.isNaN(Number(profile.averageRating))
            ? `${Number(profile.averageRating).toFixed(1)} / 5`
            : "No ratings yet";

    return (
        <section id="profile" className="student-profile-page premium-student-profile">

            <div className="profile-heading">
                <div>
                    <span className="profile-eyebrow">
                        04 - YOUR PERSONAL SPACE
                    </span>

                    <h1>Your academic <em>journey.</em></h1>

                    <p>
                        Manage your academic identity, learning activity and let
                        other students discover your profile.
                    </p>
                </div>

                {token && !isLoading && !isEditing && !error && profile.userId && (
                    <button
                        type="button"
                        className="profile-edit-button"
                        onClick={handleEdit}
                    >
                        <Pencil size={17} strokeWidth={1.5} /> Edit profile
                    </button>
                )}
            </div>

            {!token ? (
                <div className="profile-section">
                    <h2>Login Required</h2>
                    <p>Please log in to access your student profile.</p>
<a href="#account" className="profile-access-link">
    Access your account <ArrowUpRight size={17} />
</a>
                </div>
            ) : isLoading ? (
                <div className="profile-section" role="status">
                    <p>Loading your profile...</p>
                </div>
            ) : error && !profile.userId ? (
                <div className="profile-section">
                    <div className="profile-error-message" role="alert">
                        {error}
                    </div>

                    <button
                        type="button"
                        className="profile-save-button"
                        onClick={handleRetry}
                    >
                        Retry
                    </button>
                </div>
            ) : (
                <div className="profile-layout">

                    <aside className="profile-sidebar">

                        <div className="profile-avatar">
                            {(profile.fullName || "Student")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join("") || "S"}
                        </div>

                        <h2>{fullName}</h2>

                        <p className="profile-email">
                            {profile.email || "No email available"}
                        </p>

                        <span className="profile-university">
                            UM6P
                        </span>

                        <div className="profile-sidebar-divider"></div>

                        <div className="profile-sidebar-info">
                            <span>University ID</span>
                            <strong>
                                {profile.universityId || "Not available"}
                            </strong>
                        </div>

                        <div className="profile-sidebar-info">
                            <span>Study Program</span>
                            <strong>
                                {profile.major || "Not specified"}
                            </strong>
                        </div>

                        <div className="profile-sidebar-info">
                            <span>Average Rating</span>
                            <strong>{rating}</strong>
                        </div>

                    </aside>

                    <div className="profile-main">

    <nav
        className="premium-profile-navigation"
        aria-label="Profile sections"
    >
        {[
            { id: "overview", label: "Overview", icon: UserRound },
            { id: "publications", label: "Publications", icon: BookOpen },
            { id: "sessions", label: "Sessions", icon: CalendarDays },
            { id: "reviews", label: "Reviews", icon: Star }
        ].map(tab => {
            const Icon = tab.icon;

            return (
                <button
                    key={tab.id}
                    type="button"
                    className={
                        activeTab === tab.id
                            ? "premium-profile-tab active"
                            : "premium-profile-tab"
                    }
                    aria-pressed={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    disabled={isSaving}
                >
                    <Icon size={17} strokeWidth={1.5} />
                    {tab.label}
                </button>
            );
        })}
    </nav>

                        {message && (
                            <div
                                className="profile-success-message"
                                role="status"
                            >
                                {message}
                            </div>
                        )}

                        {error && (
                            <div
                                className="profile-error-message"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}

                        <div hidden={activeTab !== "overview"}>

{/* Profile completeness */}
                        <div className="profile-section">
                            <h2>Profile Completeness</h2>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "12px"
                                }}
                            >
                                <span>
                                    {completedFields} of 4 information fields completed
                                </span>

                                <strong>{completionPercentage}%</strong>
                            </div>

                            <div
                                role="progressbar"
                                aria-label="Profile completeness"
                                aria-valuenow={completionPercentage}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                style={{
                                    width: "100%",
                                    height: "10px",
                                    backgroundColor: "var(--cc-border)",
                                    borderRadius: "10px",
                                    overflow: "hidden"
                                }}
                            >
                                <div
                                    style={{
                                        width: `${completionPercentage}%`,
                                        height: "100%",
                                        backgroundColor: "var(--cc-emerald)",
                                        borderRadius: "10px",
                                        transition: "width 0.4s ease"
                                    }}
                                />
                            </div>

                            <p style={{ marginTop: "16px" }}>
                                {completionPercentage === 100
                                    ? "Your profile is complete!"
                                    : "Complete the missing information to make your profile more informative."}
                            </p>

                            <div
                                style={{
                                    display: "grid",
                                    gap: "8px",
                                    marginTop: "12px"
                                }}
                            >
                                {[
                                    {
                                        label: "Full Name",
                                        value: profile.fullName
                                    },
                                    {
                                        label: "Email",
                                        value: profile.email
                                    },
                                    {
                                        label: "University ID",
                                        value: profile.universityId
                                    },
                                    {
                                        label: "Study Program",
                                        value: profile.major
                                    }
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "12px"
                                        }}
                                    >
                                        <span>{item.label}</span>

                                        <span>
                                            {item.value &&
                                            String(item.value).trim() !== ""
                                                ? "Completed"
                                                : "Missing"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Edit profile form */}
                        {isEditing ? (
                            <form onSubmit={handleSave}>
                                <div className="profile-section">
                                    <h2>Personal Information</h2>

                                    <div className="profile-form-grid">

                                        <div className="profile-field full-width">
                                            <label htmlFor="fullName">
                                                Full Name
                                            </label>

                                            <input
                                                id="fullName"
                                                name="fullName"
                                                value={formData.fullName || ""}
                                                onChange={handleChange}
                                                placeholder="Enter your full name"
                                                required
                                                maxLength={100}
                                            />
                                        </div>

                                        <div className="profile-field full-width">
                                            <label htmlFor="email">
                                                Email Address
                                            </label>

                                            <input
                                                id="email"
                                                type="email"
                                                value={profile.email || ""}
                                                disabled
                                            />
                                        </div>

                                        <div className="profile-field full-width">
                                            <label htmlFor="universityId">
                                                University ID
                                            </label>

                                            <input
                                                id="universityId"
                                                value={profile.universityId || ""}
                                                disabled
                                            />
                                        </div>

                                        <div className="profile-field full-width">
                                            <label htmlFor="major">
                                                Study Program
                                            </label>

                                            <input
                                                id="major"
                                                name="major"
                                                value={formData.major || ""}
                                                onChange={handleChange}
                                                placeholder="e.g. Computer Science"
                                                maxLength={100}
                                            />
                                        </div>

                                    </div>
                                </div>

                                <div className="profile-form-actions">

                                    <button
                                        type="button"
                                        className="profile-cancel-button"
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="profile-save-button"
                                        disabled={isSaving}
                                    >
                                        {isSaving
                                            ? "Saving..."
                                            : "Save Changes"}
                                    </button>

                                </div>
                            </form>
                        ) : (
                            <div className="profile-section">
                                <h2>Personal Information</h2>

                                <div className="profile-sidebar-info">
                                    <span>Full Name</span>
                                    <strong>{fullName}</strong>
                                </div>

                                <div className="profile-sidebar-info">
                                    <span>Email Address</span>
                                    <strong>
                                        {profile.email || "Not available"}
                                    </strong>
                                </div>

                                <div className="profile-sidebar-info">
                                    <span>University ID</span>
                                    <strong>
                                        {profile.universityId || "Not available"}
                                    </strong>
                                </div>

                                <div className="profile-sidebar-info">
                                    <span>Study Program</span>
                                    <strong>
                                        {profile.major || "Not specified"}
                                    </strong>
                                </div>

                                <div className="profile-sidebar-info">
                                    <span>Average Rating</span>
                                    <strong>{rating}</strong>
                                </div>
                            </div>
                        )}

                        </div>

<div hidden={activeTab !== "publications"}>

{/* Student's own Skill Exchange posts */}
                        <MySkillExchangePosts
                            token={token}
                            studentId={profile.userId}
                        />

                        </div>

<div hidden={activeTab !== "sessions"}>

{/* Sessions and review submission */}
                        <MySessions
                            token={token}
                            studentId={profile.userId}
                            onReviewSubmitted={handleReviewSubmitted}
                        />

                        </div>

<div hidden={activeTab !== "reviews"}>

{/* Reviews received by the student */}
                        <StudentReviews
                            key={reviewRefreshKey}
                            studentId={profile.userId}
                            token={token}
                        />
</div>

                    </div>
                </div>
            )}
        </section>
    );
}

export default StudentProfile;

