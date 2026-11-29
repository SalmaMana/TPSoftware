import { useState, useEffect } from "react";
import MessagingModal from "../components/exchange/MessagingModal";

import {
    getAllPosts,
    createPost,
    updatePost,
    deletePost,
    getMatches
} from "../services/postService";

import {
    createConversation,
    getMessages,
    sendMessage
} from "../services/messageService";

import "./SkillExchange.css";

// Available post categories.
const categories = [
    "Programming",
    "Mathematics",
    "Languages",
    "Science",
    "Design",
    "Other"
];

// Initial values for the post form.
const emptyForm = {
    title: "",
    description: "",
    postType: "NEED",
    category: ""
};

function SkillExchange({ token, currentUser }) {

    // ==========================================
    // STATE MANAGEMENT
    // ==========================================

    // Store posts retrieved from the backend.
    const [posts, setPosts] = useState([]);

    // Search and filtering states.
    const [selectedType, setSelectedType] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    // Loading and API error states.
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);

    // Create and edit post states.
    const [showFormModal, setShowFormModal] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [editingPost, setEditingPost] = useState(null);
    const [error, setError] = useState("");

    // Post details state.
    const [selectedPost, setSelectedPost] = useState(null);

    // Delete confirmation states.
    const [postToDelete, setPostToDelete] = useState(null);
    const [deleteError, setDeleteError] = useState("");

    // Matching states.
    const [matchingPost, setMatchingPost] = useState(null);
    const [matchingPosts, setMatchingPosts] = useState([]);
    const [matchingLoading, setMatchingLoading] = useState(false);
    const [matchingError, setMatchingError] = useState("");

    // Real messaging states.
    const [conversations, setConversations] = useState([]);

    const [activeConversationId, setActiveConversationId] =
        useState(null);

    const [conversationLoading, setConversationLoading] =
        useState(false);

    const [conversationError, setConversationError] =
        useState("");

    // Information about the authenticated student.
    const currentStudent = {
        id: currentUser?.userId,
        name: currentUser?.fullName
    };

    // Retrieve the currently active conversation.
    const activeConversation = conversations.find(
        (conversation) =>
            conversation.conversationId === activeConversationId
    );

    // ==========================================
    // RETRIEVE POSTS FROM THE BACKEND
    // ==========================================

    useEffect(() => {

        let cancelled = false;

        async function loadPosts() {

            setPosts([]);
            setLoadError("");

            if (!token) {
                setLoading(false);
                return;
            }

            setLoading(true);

            try {

                // Retrieve real posts using the JWT.
                const data = await getAllPosts(token);

                if (!cancelled) {
                    setPosts(data);
                }

            } catch (err) {

                if (!cancelled) {
                    setLoadError(
                        err.message || "Failed to retrieve posts."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadPosts();

        // Prevent outdated requests from updating the state.
        return () => {
            cancelled = true;
        };

    }, [token]);

    // Reset conversation data when authentication changes.
    useEffect(() => {

        setConversations([]);
        setActiveConversationId(null);
        setConversationError("");
        setConversationLoading(false);

    }, [token]);

    // ==========================================
    // OWNERSHIP, SEARCH AND FILTERING
    // ==========================================

    // Check whether the authenticated student owns a post.
    function isOwnPost(post) {

        return (
            currentStudent.id != null &&
            post.authorId != null &&
            post.authorId === currentStudent.id
        );
    }

    // Filter posts according to their type and search query.
    const filteredPosts = posts.filter((post) => {

        const matchesType =
            selectedType === "ALL" ||
            post.postType === selectedType;

        const query = searchQuery.toLowerCase().trim();

        const matchesSearch =
            (post.title || "").toLowerCase().includes(query) ||
            (post.description || "").toLowerCase().includes(query) ||
            (post.category || "").toLowerCase().includes(query);

        return matchesType && matchesSearch;
    });

    // ==========================================
    // CREATE AND EDIT POSTS
    // ==========================================

    // Open an empty form to create a post.
    function openCreateModal() {

        setEditingPost(null);
        setFormData(emptyForm);
        setError("");
        setShowFormModal(true);
    }

    // Open a form containing the existing post information.
    function openEditModal(post) {

        // Only the owner can edit the post.
        if (!isOwnPost(post)) {
            return;
        }

        setEditingPost(post);

        setFormData({
            title: post.title,
            description: post.description,
            postType: post.postType,
            category: post.category || ""
        });

        setSelectedPost(null);
        setError("");
        setShowFormModal(true);
    }

    // Reset and close the form.
    function resetForm() {

        setShowFormModal(false);
        setEditingPost(null);
        setFormData(emptyForm);
        setError("");
    }

    // Close the form unless a request is in progress.
    function closeFormModal() {

        if (saving) {
            return;
        }

        resetForm();
    }

    // Update the corresponding form field.
    function handleChange(e) {

        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

        setError("");
    }

    // Create or update a post using the backend.
    async function handleSubmitPost(e) {

        e.preventDefault();

        if (saving) {
            return;
        }

        // Validate required fields.
        if (
            !formData.title.trim() ||
            !formData.description.trim() ||
            !formData.category.trim()
        ) {

            setError("Please complete all required fields.");
            return;
        }

        // Prepare the data expected by Spring Boot.
        const postData = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            postType: formData.postType,
            category: formData.category.trim()
        };

        setSaving(true);
        setError("");

        try {

            if (editingPost) {

                // Verify ownership before updating.
                if (!isOwnPost(editingPost)) {

                    setError("You cannot edit this post.");
                    return;
                }

                // Send a PUT request.
                const updatedPost = await updatePost(
                    editingPost.postId,
                    postData,
                    token
                );

                // Update the corresponding post in React.
                setPosts((previousPosts) =>
                    previousPosts.map((post) =>
                        post.postId === updatedPost.postId
                            ? updatedPost
                            : post
                    )
                );

            } else {

                // Send a POST request.
                const newPost = await createPost(
                    postData,
                    token
                );

                // Add the saved post to the interface.
                setPosts((previousPosts) => [
                    newPost,
                    ...previousPosts
                ]);
            }

            // Reset filters to display the saved post.
            setSelectedType("ALL");
            setSearchQuery("");

            resetForm();

        } catch (err) {

            setError(
                err.message || "Failed to save the post."
            );

        } finally {

            setSaving(false);
        }
    }

    // ==========================================
    // POST DETAILS
    // ==========================================

    // Open the details of a selected post.
    function openDetailsModal(post) {

        setMatchingPost(null);
        setSelectedPost(post);
    }

    // Close the post details modal.
    function closeDetailsModal() {

        setSelectedPost(null);
    }

    // ==========================================
    // DELETE POSTS
    // ==========================================

    // Open the deletion confirmation modal.
    function openDeleteModal(post) {

        if (!isOwnPost(post)) {
            return;
        }

        setSelectedPost(null);
        setDeleteError("");
        setPostToDelete(post);
    }

    // Close the deletion confirmation modal.
    function closeDeleteModal() {

        if (saving) {
            return;
        }

        setPostToDelete(null);
        setDeleteError("");
    }

    // Permanently delete a post from the database.
    async function handleDeletePost() {

        if (
            saving ||
            !postToDelete ||
            !isOwnPost(postToDelete)
        ) {
            return;
        }

        setSaving(true);
        setDeleteError("");

        try {

            // Send a DELETE request.
            await deletePost(
                postToDelete.postId,
                token
            );

            // Remove the deleted post from the interface.
            setPosts((previousPosts) =>
                previousPosts.filter(
                    (post) =>
                        post.postId !== postToDelete.postId
                )
            );

            setPostToDelete(null);

        } catch (err) {

            setDeleteError(
                err.message || "Failed to delete the post."
            );

        } finally {

            setSaving(false);
        }
    }

    // ==========================================
    // BACKEND MATCHING
    // ==========================================

    // Open the matching modal.
    function openMatchingModal(post) {

        setSelectedPost(null);
        setMatchingPosts([]);
        setMatchingError("");
        setMatchingLoading(true);
        setMatchingPost(post);
    }

    // Retrieve matching posts from the backend.
    useEffect(() => {

        if (!matchingPost || !token) {
            return;
        }

        let cancelled = false;

        async function loadMatches() {

            setMatchingLoading(true);
            setMatchingError("");

            try {

                // Retrieve real matching results.
                const results = await getMatches(
                    matchingPost.postId,
                    token
                );

                // Extract the complementary post.
                const formattedMatches = results.map(
                    (match) => {

                        const complementaryPost =
                            matchingPost.postType === "NEED"
                                ? match.havePost
                                : match.needPost;

                        return {
                            ...complementaryPost,
                            matchingScore: match.matchingScore
                        };
                    }
                );

                if (!cancelled) {
                    setMatchingPosts(formattedMatches);
                }

            } catch (err) {

                if (!cancelled) {

                    setMatchingError(
                        err.message || "Failed to retrieve matches."
                    );
                }

            } finally {

                if (!cancelled) {
                    setMatchingLoading(false);
                }
            }
        }

        loadMatches();

        return () => {
            cancelled = true;
        };

    }, [matchingPost, token]);

    // Close the matching modal.
    function closeMatchingModal() {

        setMatchingPost(null);
        setMatchingPosts([]);
        setMatchingError("");
        setMatchingLoading(false);
    }

    // ==========================================
    // REAL BACKEND MESSAGING
    // ==========================================

    // Create or retrieve a real conversation.
    async function openConversation(post) {

        // Prevent self-conversations and duplicate requests.
        if (
            !token ||
            isOwnPost(post) ||
            post.authorId == null ||
            conversationLoading
        ) {
            return;
        }

        setConversationLoading(true);
        setConversationError("");

        // Close other modals so loading and errors are visible.
        setSelectedPost(null);
        setMatchingPost(null);

        try {

            // Create or retrieve an existing conversation.
            const conversation = await createConversation(
                post.authorId,
                token
            );

            // Retrieve all existing messages from MySQL.
            const messages = await getMessages(
                conversation.conversationId,
                token
            );

            // Format the conversation for MessagingModal.
            const formattedConversation = {

                conversationId: conversation.conversationId,

                student: {
                    id: post.authorId,
                    name: post.authorName
                },

                messages: messages
            };

            // Add or update the conversation in React state.
            setConversations((previousConversations) => {

                const exists = previousConversations.some(
                    (item) =>
                        item.conversationId ===
                        formattedConversation.conversationId
                );

                if (exists) {

                    return previousConversations.map(
                        (item) =>
                            item.conversationId ===
                            formattedConversation.conversationId
                                ? formattedConversation
                                : item
                    );
                }

                return [
                    ...previousConversations,
                    formattedConversation
                ];
            });

            // Open the conversation modal.
            setActiveConversationId(
                conversation.conversationId
            );

        } catch (err) {

            setConversationError(
                err.message || "Failed to open the conversation."
            );

        } finally {

            setConversationLoading(false);
        }
    }

    // Close the active conversation.
    function closeConversation() {

        setActiveConversationId(null);
        setConversationError("");
    }

    // Send a real message to Spring Boot.
    async function handleSendMessage(content) {

        const trimmedContent = content.trim();

        // Validate the message.
        if (
            !token ||
            !activeConversation ||
            !trimmedContent ||
            trimmedContent.length > 500
        ) {

            throw new Error("Invalid message.");
        }

        // Retrieve the real conversation ID.
        const conversationId =
            activeConversation.conversationId;

        // Send the message to the backend.
        // Spring Boot identifies the sender using the JWT.
        const savedMessage = await sendMessage(
            conversationId,
            trimmedContent,
            token
        );

        // Add the message returned by the backend.
        setConversations((previousConversations) =>

            previousConversations.map((conversation) =>

                conversation.conversationId === conversationId

                    ? {
                        ...conversation,

                        messages: [
                            ...conversation.messages,
                            savedMessage
                        ]
                    }

                    : conversation
            )
        );
    }

    // ==========================================
    // USER INTERFACE
    // ==========================================

    // Protect the Student Exchange interface.
    if (!token || currentUser?.userId == null) {

        return (

            <section
                id="student-exchange"
                className="exchange-section"
            >

                <h2>Student Exchange</h2>

                <p className="exchange-empty">
                    Please sign in to access Student Exchange.
                </p>

            </section>
        );
    }

    return (

        <section
            id="student-exchange"
            className="exchange-section"
        >

            {/* Section heading */}
            <h2>Student Exchange</h2>

            <p className="exchange-subtitle">
                Share your skills, find help, and learn together.
            </p>

            {/* Search and filtering controls */}
            <div className="exchange-controls">

                <input
                    type="text"
                    className="exchange-search"
                    placeholder="Search for skills, subjects..."
                    aria-label="Search exchange posts"
                    value={searchQuery}
                    onChange={(e) =>
                        setSearchQuery(e.target.value)
                    }
                />

                {/* Post type filters */}
                <div className="exchange-filters">

                    {["ALL", "NEED", "HAVE"].map((type) => (

                        <button
                            key={type}
                            className={`exchange-filter-btn ${
                                selectedType === type
                                    ? "active"
                                    : ""
                            }`}
                            aria-pressed={selectedType === type}
                            onClick={() => setSelectedType(type)}
                        >
                            {type === "ALL" ? "All Posts" : type}
                        </button>

                    ))}

                </div>

                {/* Create post button */}
                <button
                    className="exchange-create-btn"
                    onClick={openCreateModal}
                    disabled={loading || saving}
                >
                    + Create Post
                </button>

            </div>

            {/* Post loading message */}
            {loading && (

                <p className="exchange-empty">
                    Loading posts...
                </p>

            )}

            {/* Backend post errors */}
            {loadError && (

                <p
                    className="exchange-error"
                    role="alert"
                >
                    {loadError}
                </p>

            )}

            {/* Empty search results */}
            {!loading &&
                !loadError &&
                filteredPosts.length === 0 && (

                    <p className="exchange-empty">
                        No posts found. Try another search.
                    </p>

                )}

            {/* Conversation loading state */}
            {conversationLoading && (

                <p className="exchange-empty">
                    Opening conversation...
                </p>

            )}

            {/* Conversation API errors */}
            {conversationError && (

                <p
                    className="exchange-error"
                    role="alert"
                >
                    {conversationError}
                </p>

            )}

            {/* POSTS GRID */}
            <div className="exchange-grid">

                {filteredPosts.map((post) => (

                    <div
                        className="exchange-card"
                        key={post.postId}
                    >

                        {/* Post type and category */}
                        <div className="exchange-card-header">

                            <span
                                className={`exchange-type ${post.postType.toLowerCase()}`}
                            >
                                {post.postType}
                            </span>

                            <span className="exchange-category">
                                {post.category || "Uncategorized"}
                            </span>

                        </div>

                        {/* Post information */}
                        <h3>{post.title}</h3>

                        <p>{post.description}</p>

                        {/* Retrieve real matching results */}
                        <button
                            className="exchange-match-btn"
                            onClick={() => openMatchingModal(post)}
                        >
                            Find Matches
                        </button>

                        {/* Author and ownership indicator */}
                        <div className="exchange-author">

                            Posted by {post.authorName}

                            {isOwnPost(post) && (

                                <span className="exchange-own-label">
                                    Your Post
                                </span>

                            )}

                        </div>

                        {/* View post details */}
                        <button
                            className="exchange-details-btn"
                            onClick={() => openDetailsModal(post)}
                        >
                            View Details
                        </button>

                        {/* Display actions according to ownership */}
                        {isOwnPost(post) ? (

                            <div className="exchange-owner-actions">

                                <button
                                    className="exchange-edit-btn"
                                    onClick={() => openEditModal(post)}
                                >
                                    Edit
                                </button>

                                <button
                                    className="exchange-delete-btn"
                                    onClick={() => openDeleteModal(post)}
                                >
                                    Delete
                                </button>

                            </div>

                        ) : (

                            <button
                                className="exchange-match-btn"
                                disabled={
                                    post.authorId == null ||
                                    conversationLoading
                                }
                                onClick={() => openConversation(post)}
                            >
                                Contact Student
                            </button>

                        )}

                    </div>

                ))}

            </div>

            {/* CREATE / EDIT POST MODAL */}
            {showFormModal && (

                <div
                    className="exchange-modal-overlay"
                    onClick={closeFormModal}
                >

                    <div
                        className="exchange-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="post-form-title"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* Modal header */}
                        <div className="exchange-modal-header">

                            <h3 id="post-form-title">

                                {editingPost
                                    ? "Edit Post"
                                    : "Create a Post"}

                            </h3>

                            <button
                                className="exchange-close-btn"
                                aria-label="Close form"
                                onClick={closeFormModal}
                                disabled={saving}
                            >
                                &times;
                            </button>

                        </div>

                        <p className="exchange-modal-subtitle">

                            {editingPost
                                ? "Update your post information."
                                : "Share what you need or what you can offer."}

                        </p>

                        {/* Shared create and edit form */}
                        <form
                            className="exchange-form"
                            onSubmit={handleSubmitPost}
                        >

                            {/* Title */}
                            <label htmlFor="post-title">
                                Title
                            </label>

                            <input
                                id="post-title"
                                type="text"
                                name="title"
                                placeholder="Enter a post title"
                                value={formData.title}
                                onChange={handleChange}
                                disabled={saving}
                                required
                            />

                            {/* Post type */}
                            <label htmlFor="post-type">
                                Post Type
                            </label>

                            <select
                                id="post-type"
                                name="postType"
                                value={formData.postType}
                                onChange={handleChange}
                                disabled={saving}
                            >

                                <option value="NEED">
                                    NEED - I need help
                                </option>

                                <option value="HAVE">
                                    HAVE - I can offer help
                                </option>

                            </select>

                            {/* Category */}
                            <label htmlFor="post-category">
                                Category
                            </label>

                            <select
                                id="post-category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                disabled={saving}
                                required
                            >

                                <option value="">
                                    Select a category
                                </option>

                                {/* Preserve existing backend categories */}
                                {formData.category &&
                                    !categories.includes(
                                        formData.category
                                    ) && (

                                        <option value={formData.category}>
                                            {formData.category}
                                        </option>

                                    )}

                                {categories.map((category) => (

                                    <option
                                        key={category}
                                        value={category}
                                    >
                                        {category}
                                    </option>

                                ))}

                            </select>

                            {/* Description */}
                            <label htmlFor="post-description">
                                Description
                            </label>

                            <textarea
                                id="post-description"
                                name="description"
                                placeholder="Describe what you need or offer..."
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                disabled={saving}
                                required
                            />

                            {/* Validation and backend errors */}
                            {error && (

                                <p
                                    className="exchange-error"
                                    role="alert"
                                >
                                    {error}
                                </p>

                            )}

                            {/* Form actions */}
                            <div className="exchange-form-actions">

                                <button
                                    type="button"
                                    className="exchange-cancel-btn"
                                    onClick={closeFormModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="exchange-submit-btn"
                                    disabled={saving}
                                >

                                    {saving
                                        ? "Saving..."
                                        : editingPost
                                            ? "Save Changes"
                                            : "Publish Post"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* POST DETAILS MODAL */}
            {selectedPost && (

                <div
                    className="exchange-modal-overlay"
                    onClick={closeDetailsModal}
                >

                    <div
                        className="exchange-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="post-details-title"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* Modal header */}
                        <div className="exchange-modal-header">

                            <h3 id="post-details-title">
                                Post Details
                            </h3>

                            <button
                                className="exchange-close-btn"
                                aria-label="Close details"
                                onClick={closeDetailsModal}
                            >
                                &times;
                            </button>

                        </div>

                        {/* Selected post information */}
                        <div className="exchange-details-content">

                            <div className="exchange-card-header">

                                <span
                                    className={`exchange-type ${selectedPost.postType.toLowerCase()}`}
                                >
                                    {selectedPost.postType}
                                </span>

                                <span className="exchange-category">

                                    {selectedPost.category ||
                                        "Uncategorized"}

                                </span>

                            </div>

                            <h4>{selectedPost.title}</h4>

                            {/* Description */}
                            <div className="exchange-details-description">

                                <h5>Description</h5>

                                <p>{selectedPost.description}</p>

                            </div>

                            {/* Author information */}
                            <div className="exchange-details-author">

                                <div className="exchange-avatar">

                                    {selectedPost.authorName?.charAt(0)
                                        || "?"}

                                </div>

                                <div>

                                    <span>Posted by</span>

                                    <strong>
                                        {selectedPost.authorName}
                                    </strong>

                                </div>

                            </div>

                            {/* Publication date */}
                            {selectedPost.creationDate && (

                                <p className="exchange-date">

                                    Published on{" "}

                                    {new Date(
                                        selectedPost.creationDate
                                    ).toLocaleDateString()}

                                </p>

                            )}

                            {/* Retrieve real matching results */}
                            <button
                                className="exchange-match-btn"
                                onClick={() =>
                                    openMatchingModal(selectedPost)
                                }
                            >
                                Find Matches
                            </button>

                            {/* Post actions */}
                            <div className="exchange-form-actions">

                                <button
                                    className="exchange-cancel-btn"
                                    onClick={closeDetailsModal}
                                >
                                    Close
                                </button>

                                {isOwnPost(selectedPost) ? (

                                    <>

                                        <button
                                            className="exchange-edit-btn"
                                            onClick={() =>
                                                openEditModal(selectedPost)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="exchange-delete-btn"
                                            onClick={() =>
                                                openDeleteModal(selectedPost)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </>

                                ) : (

                                    <button
                                        className="exchange-submit-btn"
                                        disabled={
                                            selectedPost.authorId == null ||
                                            conversationLoading
                                        }
                                        onClick={() =>
                                            openConversation(selectedPost)
                                        }
                                    >
                                        Contact Student
                                    </button>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

            )}

            {/* MATCHING MODAL */}
            {matchingPost && (

                <div
                    className="exchange-modal-overlay"
                    onClick={closeMatchingModal}
                >

                    <div
                        className="exchange-modal exchange-matching-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="matching-title"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* Modal header */}
                        <div className="exchange-modal-header">

                            <h3 id="matching-title">
                                Potential Matches
                            </h3>

                            <button
                                className="exchange-close-btn"
                                aria-label="Close matches"
                                onClick={closeMatchingModal}
                            >
                                &times;
                            </button>

                        </div>

                        <p className="exchange-modal-subtitle">
                            Discover posts that complement the selected post.
                        </p>

                        {/* Original post */}
                        <div className="exchange-match-source">

                            <span
                                className={`exchange-type ${matchingPost.postType.toLowerCase()}`}
                            >
                                {matchingPost.postType}
                            </span>

                            <h4>{matchingPost.title}</h4>

                            <p>
                                {matchingPost.category ||
                                    "Uncategorized"}
                            </p>

                        </div>

                        {/* Loading state */}
                        {matchingLoading && (

                            <p className="exchange-empty">
                                Searching for matches...
                            </p>

                        )}

                        {/* Matching API errors */}
                        {matchingError && (

                            <p
                                className="exchange-error"
                                role="alert"
                            >
                                {matchingError}
                            </p>

                        )}

                        {/* Number of matching posts */}
                        {!matchingLoading && !matchingError && (

                            <h4 className="exchange-match-heading">

                                {matchingPosts.length}{" "}

                                {matchingPosts.length === 1
                                    ? "match"
                                    : "matches"} found

                            </h4>

                        )}

                        {/* Empty matching results */}
                        {!matchingLoading &&
                            !matchingError &&
                            matchingPosts.length === 0 && (

                                <div className="exchange-no-matches">

                                    <h4>No matches yet</h4>

                                    <p>
                                        There are currently no complementary
                                        posts available.
                                    </p>

                                </div>

                            )}

                        {/* Matching posts list */}
                        <div className="exchange-match-list">

                            {matchingPosts.map((post) => (

                                <div
                                    className="exchange-match-card"
                                    key={post.postId}
                                >

                                    {/* Type and category */}
                                    <div className="exchange-card-header">

                                        <span
                                            className={`exchange-type ${post.postType.toLowerCase()}`}
                                        >
                                            {post.postType}
                                        </span>

                                        <span className="exchange-category">

                                            {post.category ||
                                                "Uncategorized"}

                                        </span>

                                    </div>

                                    <h4>{post.title}</h4>

                                    <p>{post.description}</p>

                                    {/* Real matching score */}
                                    <div className="exchange-match-count">

                                        Matching score:{" "}

                                        {Number(
                                            post.matchingScore
                                        ).toFixed(1)}%

                                    </div>

                                    {/* Author information */}
                                    <div className="exchange-author">
                                        Posted by {post.authorName}
                                    </div>

                                    {/* View matched post details */}
                                    <button
                                        className="exchange-details-btn"
                                        onClick={() =>
                                            openDetailsModal(post)
                                        }
                                    >
                                        View Details
                                    </button>

                                    {/* Contact the matched student */}
                                    {!isOwnPost(post) && (

                                        <button
                                            className="exchange-match-btn"
                                            disabled={
                                                post.authorId == null ||
                                                conversationLoading
                                            }
                                            onClick={() =>
                                                openConversation(post)
                                            }
                                        >
                                            Contact Student
                                        </button>

                                    )}

                                </div>

                            ))}

                        </div>

                        {/* Matching modal actions */}
                        <div className="exchange-form-actions">

                            <button
                                className="exchange-cancel-btn"
                                onClick={() =>
                                    openDetailsModal(matchingPost)
                                }
                            >
                                Back to Post
                            </button>

                            <button
                                className="exchange-submit-btn"
                                onClick={closeMatchingModal}
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* DELETE CONFIRMATION MODAL */}
            {postToDelete && (

                <div
                    className="exchange-modal-overlay"
                    onClick={closeDeleteModal}
                >

                    <div
                        className="exchange-modal exchange-delete-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-post-title"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="exchange-delete-icon">
                            !
                        </div>

                        <h3 id="delete-post-title">
                            Delete Post?
                        </h3>

                        <p>

                            Are you sure you want to delete{" "}

                            <strong>
                                "{postToDelete.title}"
                            </strong>?

                        </p>

                        <p className="exchange-delete-warning">
                            This action cannot be undone.
                        </p>

                        {/* Display deletion errors */}
                        {deleteError && (

                            <p
                                className="exchange-error"
                                role="alert"
                            >
                                {deleteError}
                            </p>

                        )}

                        {/* Deletion actions */}
                        <div className="exchange-form-actions">

                            <button
                                className="exchange-cancel-btn"
                                onClick={closeDeleteModal}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                className="exchange-confirm-delete-btn"
                                onClick={handleDeletePost}
                                disabled={saving}
                            >

                                {saving
                                    ? "Deleting..."
                                    : "Delete Post"}

                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* REAL MESSAGING MODAL */}
            {/* Render the conversation only when it is active. */}
            {activeConversation && (

                <MessagingModal
                    key={activeConversation.conversationId}
                    student={activeConversation.student}
                    currentStudent={currentStudent}
                    messages={activeConversation.messages}
                    onSendMessage={handleSendMessage}
                    onClose={closeConversation}
                    loading={conversationLoading}
                    loadError={conversationError}
                />

            )}

        </section>
    );
}

export default SkillExchange;