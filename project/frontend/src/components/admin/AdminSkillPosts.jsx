
import { useState, useEffect } from "react";

import {
    getAdminPosts,
    deleteAdminPost
} from "../../services/adminService";

import "./AdminSkillPosts.css";

export default function AdminSkillPosts({ token }) {

    // ==========================
    // COMPONENT STATE
    // ==========================

    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");

    // Search and filtering.
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");

    // Deletion confirmation.
    const [selectedPost, setSelectedPost] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // ==========================
    // RETRIEVE POSTS
    // ==========================

    async function loadPosts() {
        setLoading(true);
        setError("");

        try {
            const data = await getAdminPosts(token);
            setPosts(data || []);
        } catch (err) {
            setError(
                err.message || "Unable to retrieve skill posts."
            );
        } finally {
            setLoading(false);
        }
    }

    // Load posts when the component opens.
    useEffect(() => {
        loadPosts();
    }, [token]);

    // ==========================
    // STATISTICS
    // ==========================

    const totalPosts = posts.length;

    const offeredPosts = posts.filter(
        post => post.postType === "HAVE"
    ).length;

    const requestedPosts = posts.filter(
        post => post.postType === "NEED"
    ).length;

    // ==========================
    // SEARCH AND FILTERING
    // ==========================

    const filteredPosts = posts.filter(post => {

        const query = search.trim().toLowerCase();

        const matchesSearch = [
            post.title,
            post.description,
            post.authorName,
            post.category,
            post.postId
        ].some(value =>
            String(value ?? "")
                .toLowerCase()
                .includes(query)
        );

        const matchesType =
            typeFilter === "ALL" ||
            post.postType === typeFilter;

        return matchesSearch && matchesType;
    });

    // ==========================
    // DELETE A POST
    // ==========================

    async function handleDelete() {

        if (!selectedPost || deleting) {
            return;
        }

        setDeleting(true);
        setActionError("");
        setSuccess("");

        try {
            await deleteAdminPost(
                token,
                selectedPost.postId
            );

            // Immediately remove the deleted post.
            setPosts(previousPosts =>
                previousPosts.filter(
                    post => post.postId !== selectedPost.postId
                )
            );

            setSuccess("The publication was successfully removed.");
            setSelectedPost(null);

            // Synchronize with the backend.
            await loadPosts();

        } catch (err) {
            setActionError(
                err.message || "Unable to delete this post."
            );
        } finally {
            setDeleting(false);
        }
    }

    // Format the publication date.
    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        return date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // ==========================
    // USER INTERFACE
    // ==========================

    return (
        <section className="asp-page">

            {/* PAGE HEADING */}
            <div className="asp-heading">
                <div>
                    <span className="asp-eyebrow">
                        CONTENT MANAGEMENT
                    </span>

                    <h2>Skill Posts</h2>

                    <p>
                        Monitor student exchanges and maintain
                        a safe, supportive community.
                    </p>
                </div>

                <button
                    className="asp-refresh"
                    onClick={loadPosts}
                    disabled={loading || deleting}
                >
                    <span>↻</span>
                    {loading ? "Refreshing..." : "Refresh posts"}
                </button>
            </div>

            {/* STATISTICS CARDS */}
            <div className="asp-statistics">

                <div className="asp-stat-card">
                    <span className="asp-stat-icon asp-purple">
                        ▤
                    </span>
                    <p>Total publications</p>
                    <strong>
                        {loading || error ? "—" : totalPosts}
                    </strong>
                    <small>Published skill posts</small>
                </div>

                <div className="asp-stat-card">
                    <span className="asp-stat-icon asp-green">
                        ↗
                    </span>
                    <p>Skills offered</p>
                    <strong>
                        {loading || error ? "—" : offeredPosts}
                    </strong>
                    <small>Knowledge shared</small>
                </div>

                <div className="asp-stat-card">
                    <span className="asp-stat-icon asp-blue">
                        ↙
                    </span>
                    <p>Skills requested</p>
                    <strong>
                        {loading || error ? "—" : requestedPosts}
                    </strong>
                    <small>Learning opportunities</small>
                </div>

            </div>

            {/* ERROR AND SUCCESS MESSAGES */}
            {error && (
                <div className="asp-alert asp-error" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="asp-alert asp-success" role="status">
                    <span>{success}</span>

                    <button
                        onClick={() => setSuccess("")}
                        aria-label="Dismiss success message"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* MAIN CONTENT PANEL */}
            <div className="asp-panel">

                <div className="asp-panel-header">
                    <div>
                        <h3>All publications</h3>
                        <p>
                            {loading || error
                                ? "Student publications"
                                : `${filteredPosts.length} of ${totalPosts} posts`}
                        </p>
                    </div>

                    <span className="asp-live-label">
                        <span></span>
                        Moderation
                    </span>
                </div>

                {/* SEARCH AND FILTERS */}
                <div className="asp-toolbar">

                    <div className="asp-search">
                        <span aria-hidden="true">⌕</span>

                        <input
                            type="search"
                            placeholder="Search posts, students or categories..."
                            aria-label="Search skill posts"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className="asp-filter"
                        aria-label="Filter by post type"
                        value={typeFilter}
                        onChange={event =>
                            setTypeFilter(event.target.value)
                        }
                    >
                        <option value="ALL">
                            All post types
                        </option>
                        <option value="HAVE">
                            Skills offered
                        </option>
                        <option value="NEED">
                            Skills requested
                        </option>
                    </select>

                </div>

                {/* LOADING STATE */}
                {loading ? (

                    <div
                        className="asp-skeleton-container"
                        role="status"
                        aria-label="Loading skill posts"
                    >
                        {[1, 2, 3, 4].map(item => (
                            <div
                                key={item}
                                className="asp-skeleton"
                            />
                        ))}
                    </div>

                ) : error ? (

                    /* ERROR STATE */
                    <div className="asp-empty">
                        <h3>Unable to load publications</h3>
                        <p>Try refreshing the page.</p>

                        <button
                            className="asp-refresh"
                            onClick={loadPosts}
                        >
                            Try again
                        </button>
                    </div>

                ) : filteredPosts.length === 0 ? (

                    /* EMPTY STATE */
                    <div className="asp-empty">

                        <div className="asp-empty-icon">▤</div>

                        <h3>
                            {posts.length === 0
                                ? "No publications yet"
                                : "No matching publications"}
                        </h3>

                        <p>
                            {posts.length === 0
                                ? "Student skill posts will appear here."
                                : "Try changing your search or filters."}
                        </p>

                        {posts.length > 0 && (
                            <button
                                className="asp-refresh"
                                onClick={() => {
                                    setSearch("");
                                    setTypeFilter("ALL");
                                }}
                            >
                                Clear filters
                            </button>
                        )}

                    </div>

                ) : (

                    /* SKILL POSTS TABLE */
                    <div className="asp-table-wrapper">

                        <table className="asp-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Publication</th>
                                    <th>Student</th>
                                    <th>Type</th>
                                    <th>Category</th>
                                    <th>Published</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredPosts.map(post => (

                                    <tr key={post.postId}>

                                        <td className="asp-id">
                                            #{post.postId}
                                        </td>

                                        <td>
                                            <div className="asp-post-title">
                                                {post.title}
                                            </div>

                                            <div
                                                className="asp-description"
                                                title={post.description}
                                            >
                                                {post.description}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="asp-author">

                                                <div className="asp-avatar">
                                                    {(post.authorName || "?")
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <div>
                                                    <strong>
                                                        {post.authorName}
                                                    </strong>

                                                    <small>
                                                        ID #{post.authorId}
                                                    </small>
                                                </div>

                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className={`asp-type ${
                                                    post.postType === "HAVE"
                                                        ? "asp-have"
                                                        : "asp-need"
                                                }`}
                                            >
                                                {post.postType}
                                            </span>
                                        </td>

                                        <td>{post.category}</td>

                                        <td>
                                            {formatDate(post.creationDate)}
                                        </td>

                                        <td>
                                            <button
                                                className="asp-delete-button"
                                                disabled={deleting}
                                                onClick={() => {
                                                    setSelectedPost(post);
                                                    setActionError("");
                                                    setSuccess("");
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                <div className="asp-panel-footer">
                    CompusConnect · Content moderation
                </div>

            </div>

            {/* DELETE CONFIRMATION DIALOG */}
            {selectedPost && (

                <div className="asp-modal-overlay">

                    <div
                        className="asp-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="asp-delete-title"
                    >

                        <div className="asp-warning-icon">!</div>

                        <h3 id="asp-delete-title">
                            Remove publication?
                        </h3>

                        <p>
                            You are about to permanently remove
                            the following skill post:
                        </p>

                        <div className="asp-selected-post">
                            <strong>{selectedPost.title}</strong>

                            <small>
                                Published by {selectedPost.authorName}
                            </small>
                        </div>

                        <p className="asp-warning-text">
                            This action cannot be undone.
                        </p>

                        {actionError && (
                            <div
                                className="asp-alert asp-error"
                                role="alert"
                            >
                                {actionError}
                            </div>
                        )}

                        <div className="asp-modal-actions">

                            <button
                                className="asp-cancel"
                                disabled={deleting}
                                onClick={() => setSelectedPost(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className="asp-confirm"
                                disabled={deleting}
                                onClick={handleDelete}
                            >
                                {deleting
                                    ? "Removing..."
                                    : "Remove publication"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </section>
    );
}
