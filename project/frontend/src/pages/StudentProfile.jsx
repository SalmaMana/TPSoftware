
import { useState, useEffect } from "react";
import {
    getCurrentUser,
    updateProfile
} from "../services/authService";

import "./StudentProfile.css";

const initialProfile = {
    userId: "",
    fullName: "",
    email: "",
    universityId: "",
    major: "",
    averageRating: null
};

function StudentProfile({ token }) {
    const [profile, setProfile] = useState(initialProfile);
    const [formData, setFormData] = useState(initialProfile);

    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Load the logged-in student's profile.
    useEffect(() => {
        async function loadProfile() {
            if (!token) {
                setProfile(initialProfile);
                setFormData(initialProfile);
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError("");

                const data = await getCurrentUser(token);

                setProfile(data);
                setFormData(data);
            } catch (err) {
                setError(
                    err.message || "Unable to load your profile."
                );
            } finally {
                setIsLoading(false);
            }
        }

        loadProfile();
    }, [token]);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    function handleEdit() {
        setFormData({ ...profile });
        setIsEditing(true);
        setMessage("");
        setError("");
    }

    function handleCancel() {
        setFormData({ ...profile });
        setIsEditing(false);
        setMessage("");
        setError("");
    }

    // Save changes through the backend.
    async function handleSave(event) {
        event.preventDefault();

        try {
            setIsSaving(true);
            setError("");
            setMessage("");

            const updatedProfile = await updateProfile(
                {
                    fullName: formData.fullName,
                    major: formData.major
                },
                token
            );

            setProfile(updatedProfile);
            setFormData(updatedProfile);

            setIsEditing(false);
            setMessage("Your profile has been updated successfully.");
        } catch (err) {
            setError(
                err.message || "Unable to update your profile."
            );
        } finally {
            setIsSaving(false);
        }
    }

    const fullName = profile.fullName || "Your Name";

    const rating =
        profile.averageRating != null
            ? Number(profile.averageRating).toFixed(1) + " / 5"
            : "No ratings yet";

    return (
        <section id="profile" className="student-profile-page">

            <div className="profile-heading">
                <div>
                    <span className="profile-eyebrow">
                        STUDENT COMMUNITY
                    </span>

                    <h1>My Profile</h1>

                    <p>
                        Manage your personal information and let
                        other students discover your profile.
                    </p>
                </div>

                {token && !isLoading && !isEditing && !error && (
                    <button
                        className="profile-edit-button"
                        onClick={handleEdit}
                    >
                        Edit Profile
                    </button>
                )}
            </div>

            {!token ? (
                <div className="profile-section">
                    <h2>Login Required</h2>
                    <p>
                        Please log in to access your student profile.
                    </p>
                </div>
            ) : isLoading ? (
                <div className="profile-section">
                    <p>Loading your profile...</p>
                </div>
            ) : (
                <div className="profile-layout">

                    <aside className="profile-sidebar">

                        <div className="profile-avatar">
                            {profile.fullName
                                ? profile.fullName.charAt(0).toUpperCase()
                                : "?"}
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

                    <main className="profile-main">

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
                                                maxLength="100"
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
                                                maxLength="100"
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

                    </main>
                </div>
            )}

        </section>
    );
}

export default StudentProfile;
