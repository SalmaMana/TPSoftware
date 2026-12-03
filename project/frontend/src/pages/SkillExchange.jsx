import { useState, useEffect } from "react";
import MessagingModal from "../components/exchange/MessagingModal";
import ReportModal from "../components/exchange/ReportModal";
import { proposeSession } from "../services/sessionService";

import {
    getAllPosts,
    createPost,
    updatePost,
    deletePost,
    getMatches
} from "../services/postService";

import {
    createConversation,
    getMyConversations,
    getMessages,
    sendMessage,
    markConversationAsRead
} from "../services/messageService";

import "./SkillExchange.css";
import "./PremiumExchange.css";

import {
    GraduationCap,
    BookOpen,
    ArrowUpRight,
    Code2,
    Calculator,
    Languages,
    FlaskConical,
    Palette,
    Lightbulb,
    MessagesSquare,
    LockKeyhole
} from "lucide-react";

const skillIcons = {
    Programming: Code2,
    Mathematics: Calculator,
    Languages: Languages,
    Science: FlaskConical,
    Design: Palette,
    Other: Lightbulb
};

function ExchangeSkillIcon({ category }) {
    const Icon = skillIcons[category] || Lightbulb;
    return <Icon size={48} strokeWidth={1.1} />;
}


// Sort inbox conversations by the timestamp of their latest message.
function sortConversationsByLatestMessage(conversations) {
    const getLatestTime = (conversation) => {
        const messages = conversation.messages || [];
        const latest = messages.length ? messages[messages.length - 1] : null;
        if (!latest) return 0;
        const rawTime = latest.createdAt || latest.sentAt || latest.timestamp || latest.date;
        const parsedTime = rawTime ? new Date(rawTime).getTime() : 0;
        return Number.isFinite(parsedTime) ? parsedTime : 0;
    };

    return [...conversations].sort(
        (a, b) => getLatestTime(b) - getLatestTime(a)
    );
}


// Read the creation timestamp from the date fields supported by the API.
// Numeric timestamps are accepted in either seconds or milliseconds.
function getPostTimestamp(post) {
    const possibleDateFields = [
        post.createdAt,
        post.postedAt,
        post.createdDate,
        post.creationDate,
        post.date,
        post.publicationDate,
        post.timestamp
    ];

    for (const rawDate of possibleDateFields) {
        if (rawDate === null || rawDate === undefined || rawDate === "") {
            continue;
        }

        const timestamp = typeof rawDate === "number"
            ? (rawDate < 1000000000000 ? rawDate * 1000 : rawDate)
            : Date.parse(rawDate);

        if (Number.isFinite(timestamp)) {
            return timestamp;
        }
    }

    return null;
}

// Display a post age when the backend provides a creation timestamp.
function formatPostAge(post) {
    const timestamp = getPostTimestamp(post);
    if (timestamp === null) return null;
    const date = new Date(timestamp);
    const elapsed = Math.max(0, Date.now() - date.getTime());
    const minutes = Math.floor(elapsed / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
    return date.toLocaleDateString();
}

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
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [postSortOrder, setPostSortOrder] = useState("newest"); 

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

    // Store the publication or student being reported.
    const [reportTarget, setReportTarget] = useState(null);

    // Delete confirmation states.
    const [postToDelete, setPostToDelete] = useState(null);
    const [deleteError, setDeleteError] = useState("");

    // Matching states.
const [matchingPost, setMatchingPost] = useState(null);
const [matchingPosts, setMatchingPosts] = useState([]);
const [matchingLoading, setMatchingLoading] = useState(false);
const [matchingError, setMatchingError] = useState("");

// Sorting order for matching results.
const [matchSortOrder, setMatchSortOrder] = useState("best");
// Session proposal modal state
const [sessionProposalPost, setSessionProposalPost] = useState(null);
const [sessionScheduledAt, setSessionScheduledAt] = useState("");
const [sessionDetails, setSessionDetails] = useState("");
const [sessionProposalLoading, setSessionProposalLoading] = useState(false);
const [sessionProposalError, setSessionProposalError] = useState("");
const [sessionProposalSuccess, setSessionProposalSuccess] = useState("");

    // Real messaging states.
    const [conversations, setConversations] = useState([]);
    // Track unread messages in each conversation.
    const [unreadCounts, setUnreadCounts] = useState({});

    const [activeConversationId, setActiveConversationId] =
        useState(null);

    const [conversationLoading, setConversationLoading] =
        useState(false);

    const [conversationError, setConversationError] =
        useState("");

    // Dedicated inbox loading and error states.
    const [inboxLoading, setInboxLoading] = useState(false);
    const [inboxError, setInboxError] = useState("");

    // Information about the authenticated student.
    const currentStudent = {
        id: currentUser?.userId,
        name: currentUser?.fullName
    };
    // Sort matching results based on the selected order.
const sortedMatchingPosts = [...matchingPosts].sort((a, b) => {

    if (matchSortOrder === "best") {
        return (b.matchingScore || 0) - (a.matchingScore || 0);
    }

    if (matchSortOrder === "lowest") {
        return (a.matchingScore || 0) - (b.matchingScore || 0);
    }

    if (matchSortOrder === "alphabetical") {
        return (a.title || "").localeCompare(b.title || "");
    }

    return 0;
});

    // Retrieve the currently active conversation.
    const activeConversation = conversations.find(
        (conversation) =>
            String(conversation.conversationId) ===
            String(activeConversationId)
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

    // Retrieve the authenticated student's conversation inbox.
    useEffect(() => {

        let cancelled = false;

        async function loadConversations() {

            setConversations([]);
            setActiveConversationId(null);
            setConversationError("");
            setConversationLoading(false);
            setInboxError("");

            if (!token || currentUser?.userId == null) {
                setInboxLoading(false);
                return;
            }

            setInboxLoading(true);

            try {

                // Retrieve conversations belonging to the logged-in student.
                const data = await getMyConversations(token);

                // Retrieve the latest messages for inbox previews.
                const formattedConversations = await Promise.all(
                    data.map(async (conversation) => {

                        // Identify the participant who is not the current student.
                        const currentId = String(currentUser.userId);
                        const participant1IsCurrent =
                            String(conversation.participant1Id) === currentId;

                        const otherStudentId = participant1IsCurrent
                            ? conversation.participant2Id
                            : conversation.participant1Id;

                        const otherStudentName = participant1IsCurrent
                            ? conversation.participant2Name
                            : conversation.participant1Name;

                        let messages = [];

                        try {
                            const fetchedMessages = await getMessages(
                                conversation.conversationId,
                                token
                            );

                            messages = Array.isArray(fetchedMessages)
                                ? fetchedMessages
                                : [];
                        } catch (messageError) {
                            // Keep the conversation visible even if its messages fail to load.
                            console.error(
                                "Could not load conversation messages:",
                                messageError
                            );
                        }

                        return {
                            conversationId: conversation.conversationId,
                            student: {
                                id: otherStudentId,
                                name: otherStudentName || "Student"
                            },
                            messages
                        };
                    })
                );

                if (!cancelled) {
                    // Save the loaded conversations in sorted order.
const sortedConversations = sortConversationsByLatestMessage(
    formattedConversations
);

setConversations(sortedConversations);

// Use the unread counts calculated by the backend.
const counts = {};

data.forEach((conversation) => {
    counts[conversation.conversationId] =
        conversation.unreadCount || 0;
});

setUnreadCounts(counts);
                }

            } catch (err) {

                if (!cancelled) {
                    setInboxError(
                        err.message || "Failed to retrieve your conversations."
                    );
                }

            } finally {

                if (!cancelled) {
                    setInboxLoading(false);
                }
            }
        }

        loadConversations();

        return () => {
            cancelled = true;
        };

    }, [token, currentUser?.userId]);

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

    // Open the report form for another student's publication.
    function openPostReport(post) {

        if (
            !token ||
            !post ||
            post.postId == null ||
            post.authorId == null ||
            currentStudent.id == null ||
            String(post.authorId) === String(currentStudent.id)
        ) {
            return;
        }

        setReportTarget({
            type: "post",
            targetId: post.postId,
            targetName: post.title,
            targetDescription: `Published by ${post.authorName || "Student"}`
        });

        setSelectedPost(null);
    }

    // Open the report form for a conversation participant.
    function openStudentReport(student) {

        if (
            !token ||
            !student ||
            student.id == null ||
            currentStudent.id == null ||
            String(student.id) === String(currentStudent.id)
        ) {
            return;
        }

        setReportTarget({
            type: "student",
            targetId: student.id,
            targetName: student.name || "Student",
            targetDescription: "Student Exchange participant"
        });

        closeConversation();
    }

    // Close the reporting interface.
    function closeReportModal() {
        setReportTarget(null);
    }

    // Filter posts according to their type and search query.
    const filteredPosts = posts.filter((post) => {

    // Filter by post type.
    const matchesType =
        selectedType === "ALL" ||
        post.postType === selectedType;

    // Filter by category.
    const matchesCategory =
        selectedCategory === "ALL" ||
        post.category === selectedCategory;

    // Filter by keyword.
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
        (post.title || "").toLowerCase().includes(query) ||
        (post.description || "").toLowerCase().includes(query) ||
        (post.category || "").toLowerCase().includes(query) ||
        (post.authorName || "").toLowerCase().includes(query) ||
        (post.postType || "").toLowerCase().includes(query) ||
        (post.postType === "NEED" && "i need looking for help".includes(query)) ||
        (post.postType === "HAVE" && "i have offering a skill".includes(query));

    return matchesType && matchesCategory && matchesSearch;
});

    // Sort filtered posts by their actual creation timestamp.
    // Posts without a valid date are placed after dated posts.
    const sortedPosts = [...filteredPosts].sort((a, b) => {
        const aTime = getPostTimestamp(a);
        const bTime = getPostTimestamp(b);

        if (aTime === null && bTime === null) return 0;
        if (aTime === null) return 1;
        if (bTime === null) return -1;

        return postSortOrder === "oldest"
            ? aTime - bTime
            : bTime - aTime;
    });

    // ==========================================
    // CREATE AND EDIT POSTS
    // ==========================================

    // Open an empty form to create a post.
    function openCreateModal(type = "NEED") {

        setEditingPost(null);
        setFormData({ ...emptyForm, postType: type });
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

        // Validate trimmed content so whitespace alone cannot be submitted.
        const trimmedTitle = formData.title.trim();
        const trimmedDescription = formData.description.trim();

        if (!trimmedTitle || !trimmedDescription || !formData.category.trim()) {
            setError("Please complete all required fields.");
            return;
        }

        if (trimmedTitle.length < 5) {
            setError("Your title must contain at least 5 characters.");
            return;
        }

        if (trimmedDescription.length < 20) {
            setError("Your description must contain at least 20 characters so other students understand your post.");
            return;
        }

        // Prepare the data expected by Spring Boot.
        const postData = {
            title: trimmedTitle,
            description: trimmedDescription,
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
            setSelectedCategory("ALL");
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
    // Open the session proposal form for a matched student.
function openSessionProposal(post) {
    setSessionProposalPost(post);
    setSessionScheduledAt("");
    setSessionDetails("");
    setSessionProposalError("");
    setSessionProposalSuccess("");
}

// Submit a session proposal to the selected student.
async function handleSessionProposalSubmit(event) {
    event.preventDefault();

    if (!sessionProposalPost || !sessionScheduledAt || !sessionDetails.trim()) {
        setSessionProposalError("Please complete all fields.");
        return;
    }

    if (new Date(sessionScheduledAt) <= new Date()) {
        setSessionProposalError("Please choose a future date and time.");
        return;
    }

    setSessionProposalLoading(true);
    setSessionProposalError("");
    setSessionProposalSuccess("");

    try {
        await proposeSession(
            {
                receiverId: sessionProposalPost.authorId,
                scheduledAt: sessionScheduledAt,
                details: sessionDetails.trim()
            },
            token
        );

        setSessionProposalSuccess("Session proposal sent successfully!");
        setSessionProposalPost(null);
        setSessionScheduledAt("");
        setSessionDetails("");
    } catch (error) {
        setSessionProposalError(
            error.message || "Failed to send session proposal."
        );
    } finally {
        setSessionProposalLoading(false);
    }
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
            matchingScore: match.matchingScore,
            sharedKeywords: match.sharedKeywords || []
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

                    return sortConversationsByLatestMessage(
                        previousConversations.map((item) =>
                            String(item.conversationId) === String(formattedConversation.conversationId)
                                ? formattedConversation
                                : item
                        )
                    );
                }

                return sortConversationsByLatestMessage([
                    ...previousConversations,
                    formattedConversation
                ]);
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

    // Open a conversation that already exists in the inbox.
    async function openExistingConversation(conversation) {

        if (!token || conversationLoading) {
            return;
        }

        setConversationLoading(true);
        setConversationError("");
        setActiveConversationId(conversation.conversationId);
        

        try {

            // Mark the conversation as read first.
await markConversationAsRead(conversation.conversationId, token);

// Then load its messages.
const messages = await getMessages(conversation.conversationId, token);

// Clear the unread badge for this conversation.
setUnreadCounts((previous) => ({
    ...previous,
    [conversation.conversationId]: 0
}));


            setConversations((previousConversations) =>
                sortConversationsByLatestMessage(
                    previousConversations.map((item) =>
                        String(item.conversationId) ===
                        String(conversation.conversationId)
                            ? { ...item, messages }
                            : item
                    )
                )
            );

        } catch (err) {

            setConversationError(
                err.message || "Failed to retrieve this conversation."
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
        setConversations((previousConversations) => {
            const updatedConversations = previousConversations.map((conversation) =>
                String(conversation.conversationId) === String(conversationId)
                    ? {
                        ...conversation,
                        messages: [
                            ...(conversation.messages || []),
                            savedMessage
                        ]
                    }
                    : conversation
            );

            // Move the conversation just updated to the top of the inbox.
            const updatedConversation = updatedConversations.find(
                (conversation) => String(conversation.conversationId) === String(conversationId)
            );

            return updatedConversation
                ? [
                    updatedConversation,
                    ...updatedConversations.filter(
                        (conversation) => String(conversation.conversationId) !== String(conversationId)
                    )
                ]
                : sortConversationsByLatestMessage(updatedConversations);
        });
    }

    // ==========================================
    // USER INTERFACE
    // ==========================================

    // Protect the Student Exchange interface.
    if (!token || currentUser?.userId == null) {

        return (

            <section
                id="student-exchange"
                className="exchange-section exchange-premium"
            >

                <div className="exchange-editorial-heading">
    <div>
        <span className="cc-eyebrow">
            02 - THE KNOWLEDGE EXCHANGE
        </span>

        <h2>
            Share knowledge.
            <em>Grow together.</em>
        </h2>
    </div>
</div>

<div className="exchange-member-preview">
    <LockKeyhole size={36} strokeWidth={1.2} />

    <h3>Great minds grow together.</h3>

    <p>
        Sign in to discover skills, meet learning partners,
        and exchange knowledge with other students.
    </p>

    <a href="#account" className="exchange-member-link">
        Access your account <ArrowUpRight size={18} />
    </a>
</div>

                

            </section>
        );
    }

    return (

        <section
            id="student-exchange"
            className="exchange-section exchange-premium"
        >

            <div className="exchange-editorial-heading">

    <div>
        <span className="cc-eyebrow">
            02 - THE KNOWLEDGE EXCHANGE
        </span>

        <h2>
            Share knowledge.
            <em>Grow together.</em>
        </h2>
    </div>

    <p>
        Everyone has something to teach.
        Everyone has something to learn.
        Find your next opportunity within
        the UM6P community.
    </p>

</div>

<div className="exchange-opportunities">

    <button
        type="button"
        className="exchange-opportunity offer"
        onClick={() => openCreateModal("HAVE")}
        disabled={loading || saving}
    >
        <GraduationCap size={42} strokeWidth={1.2} />

        <h3>Share a skill.</h3>

        <p>
            Turn your knowledge into someone else's opportunity.
        </p>

        <span>
            Offer a skill <ArrowUpRight size={18} />
        </span>
    </button>

    <button
        type="button"
        className="exchange-opportunity seek"
        onClick={() => openCreateModal("NEED")}
        disabled={loading || saving}
    >
        <BookOpen size={42} strokeWidth={1.2} />

        <h3>Learn a skill.</h3>

        <p>
            Find someone who can help you take your next step.
        </p>

        <span>
            Request a skill <ArrowUpRight size={18} />
        </span>
    </button>

</div>
            {/* Category filter */}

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

                {searchQuery.trim() && (
                    <button
                        type="button"
                        className="exchange-clear-search-btn"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                    >
                        Clear Search
                    </button>
                )}

                {/* Sort order */}
                <label className="exchange-sort-control">
                    <span>Sort posts:</span>
                    <select
                        value={postSortOrder}
                        onChange={(e) => setPostSortOrder(e.target.value)}
                        aria-label="Sort posts by date"
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                    </select>
                </label>
                {/* Category filter */}
              <label className="exchange-category-filter">
                  <span>Category:</span>

                     <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                      aria-label="Filter posts by category"
                      >
        <option value="ALL">All Categories</option>

        {categories.map((category) => (
            <option key={category} value={category}>
                {category}
            </option>
        ))}
    </select>
</label>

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
                            {type === "ALL" ? "All posts" : type === "NEED" ? "Seeking skills" : "Offering skills"}
                        </button>

                    ))}

                </div>

                <p className="exchange-results-count" aria-live="polite">
                    Showing {filteredPosts.length} of {posts.length} posts
                </p>

                {/* Create post button */}
                <button
                    className="exchange-create-btn"
                    onClick={() => openCreateModal()}
                    disabled={loading || saving}
                >
                    + Create Post
                </button>

            </div>

            {/* CONVERSATION INBOX */}
            <div className="exchange-inbox">

                <div className="exchange-inbox-header">
                    <div>
                        <h3><MessagesSquare size={25} strokeWidth={1.4} /> Your conversations</h3>
                        <p>Your conversations with other students</p>
                    </div>
                    <span className="exchange-inbox-count">
                        {conversations.length}
                    </span>
                </div>

                {inboxLoading && (
                    <p className="exchange-inbox-status">
                        Loading your conversations...
                    </p>
                )}

                {inboxError && (
                    <p className="exchange-error" role="alert">
                        {inboxError}
                    </p>
                )}

                {!inboxLoading && !inboxError && conversations.length === 0 && (
                    <p className="exchange-inbox-empty">
                        You have no conversations yet. Use Contact Student on a post to start one.
                    </p>
                )}

                {conversations.length > 0 && (
                    <div className="exchange-inbox-list">
                        {conversations.map((conversation) => {

                            const latestMessage =
                                conversation.messages?.length > 0
                                    ? conversation.messages[
                                          conversation.messages.length - 1
                                      ]
                                    : null;

                            const sentByCurrentStudent =
                                latestMessage &&
                                String(latestMessage.senderId) ===
                                    String(currentStudent.id);

                            const previewText = latestMessage
                                ? `${sentByCurrentStudent ? "You: " : ""}${
                                      latestMessage.content || "New message"
                                  }`
                                : "No messages yet";

                            return (
                                <button
                                    type="button"
                                    className="exchange-inbox-item"
                                    key={conversation.conversationId}
                                    onClick={() => openExistingConversation(conversation)}
                                    disabled={conversationLoading}
                                >
                                    <span className="exchange-inbox-avatar">
                                        {(conversation.student.name || "S")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </span>
                                    <span className="exchange-inbox-info">
    <strong>{conversation.student.name}</strong>
    <span>{previewText}</span>
</span>

{/* Unread messages badge */}
{(unreadCounts[conversation.conversationId] || 0) > 0 && (
    <span className="exchange-unread-badge">
        {unreadCounts[conversation.conversationId]}
    </span>
)}
                                    <span className="exchange-inbox-arrow" aria-hidden="true">
                                        &rsaquo;
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}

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

                    <div className="exchange-empty-state">
                        <h3>No posts match your search</h3>
                        <p>Try a different keyword or reset your filters to see all posts.</p>
                        <button
                         type="button"
                         className="exchange-reset-filters-btn"
                         onClick={() => {
                          setSearchQuery("");
                          setSelectedType("ALL");
                          setSelectedCategory("ALL");
                          }}
>
                        Reset Search and Filters
                        </button>
                    </div>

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

                {sortedPosts.map((post) => (

                    <div
                        className={`exchange-card exchange-card-${post.postType.toLowerCase()}`}
                        key={post.postId}
                    >

                        {/* Post type, category, and publication age */}
                        <div className="exchange-card-header">

                            <span
                                className={`exchange-type ${post.postType.toLowerCase()}`}
                            >
                                {post.postType === "NEED" ? "I NEED" : "I HAVE"}
                            </span>

                            <span className="exchange-post-type-caption">
                                {post.postType === "NEED" ? "Looking for help" : "Offering a skill"}
                            </span>

                            <span className="exchange-category">
                                {post.category || "Uncategorized"}
                            </span>

                        </div>

                        {formatPostAge(post) && (
                            <span className="exchange-post-age">
                                {formatPostAge(post)}
                            </span>
                        )}

                        <div className="exchange-skill-art">
    <ExchangeSkillIcon category={post.category} />

    <span>
        {post.category || "General knowledge"}
    </span>

    <span
        className="exchange-art-decoration"
        aria-hidden="true"
    >
        {post.postType === "NEED" ? "N" : "H"}
    </span>
</div>

{/* Post information */}
                        <h3>{post.title}</h3>

                        <p className="exchange-card-description">{post.description}</p>

                        {/* Retrieve real matching results */}
                        <button
                            className="exchange-match-btn"
                            onClick={() => openMatchingModal(post)}
                        >
                            Find Matches
                        </button>

                        {/* Author and ownership indicator */}
                        <div className="exchange-author">
                            <span className="exchange-author-avatar" aria-hidden="true">
                                {(post.authorName || "Student")
                                    .trim()
                                    .split(/\s+/)
                                    .filter(Boolean)
                                    .slice(0, 2)
                                    .map((part) => part.charAt(0).toUpperCase())
                                    .join("")}
                            </span>
                            <span className="exchange-author-name">Posted by {post.authorName || "Student"}</span>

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
                                placeholder="e.g. Need help with Python or I can teach French"
                                value={formData.title}
                                onChange={handleChange}
                                disabled={saving}
                                maxLength={100}
                                required
                            />
                            <small className="exchange-field-hint">Keep it short and specific (at least 5 characters). {formData.title.length}/100</small>

                            {/* Clearly distinguish whether you need or offer a skill */}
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

                            <small className="exchange-field-hint">NEED means you are looking for help; HAVE means you can offer help.</small>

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
                                placeholder="Add details: what you want to learn or teach, your level, availability, or what kind of help would be useful..."
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                disabled={saving}
                                maxLength={1000}
                                required
                            />
                            <small className="exchange-field-hint">Be specific so other students understand your post (at least 20 characters). {formData.description.length}/1000</small>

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

                            {/* Report another student's publication */}
                            {selectedPost.authorId != null &&
                                selectedPost.postId != null &&
                                String(selectedPost.authorId) !== String(currentStudent.id) && (

                                <button
                                    type="button"
                                    className="report-cancel-button"
                                    style={{
                                        color: "#b91c1c",
                                        borderColor: "#fecaca",
                                        backgroundColor: "#fff7f7",
                                        width: "100%",
                                        marginTop: "12px"
                                    }}
                                    onClick={() => openPostReport(selectedPost)}
                                >
                                    Report Publication
                                </button>

                            )}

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
                        {/* Sort matching results */}
{!matchingLoading && !matchingError && matchingPosts.length > 1 && (

    <label className="exchange-match-sort">

        <span>Sort matches:</span>

        <select
            value={matchSortOrder}
            onChange={(e) => setMatchSortOrder(e.target.value)}
        >
            <option value="best">Best match first</option>
            <option value="lowest">Lowest score first</option>
            <option value="alphabetical">Alphabetical</option>
        </select>

    </label>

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

                            {sortedMatchingPosts.map((post) => (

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

    <div className="premium-match-score-heading">

        <span>Matching score</span>

        <strong>
            {Number(post.matchingScore).toFixed(1)}%
        </strong>

    </div>

    <div
        className="premium-match-track"
        role="progressbar"
        aria-label="Matching score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.max(
            0,
            Math.min(100, Number(post.matchingScore) || 0)
        )}
    >
        <div
            className="premium-match-fill"
            style={{
                width: `${Math.max(
                    0,
                    Math.min(
                        100,
                        Number(post.matchingScore) || 0
                    )
                )}%`
            }}
        />
    </div>

    <span className="premium-match-note">
        Based on complementary skills and shared keywords
    </span>

</div>

                                    {/* Explanation of why the posts match */}
{post.sharedKeywords?.length > 0 && (

    <div className="exchange-match-explanation">

        <h5>Shared keywords</h5>

        <div className="exchange-keyword-tags">

            {post.sharedKeywords.map((keyword) => (

                <span
                    className="exchange-keyword-tag"
                    key={keyword}
                >
                    {keyword}
                </span>

            ))}

        </div>

        <p className="exchange-match-reason">
            Both posts mention similar keywords,
            which contributed to this match.
        </p>

    </div>

)}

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
    <>
        <button
            className="exchange-match-btn"
            disabled={post.authorId == null || conversationLoading}
            onClick={() => openConversation(post)}
        >
            Contact Student
        </button>

        <button
            className="exchange-details-btn"
            disabled={post.authorId == null}
            onClick={() => openSessionProposal(post)}
        >
            Propose Session
        </button>
    </>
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

            {/* REPORT MODAL */}
            {reportTarget && (

                <ReportModal
                    key={`${reportTarget.type}-${reportTarget.targetId}`}
                    type={reportTarget.type}
                    targetId={reportTarget.targetId}
                    targetName={reportTarget.targetName}
                    targetDescription={reportTarget.targetDescription}
                    token={token}
                    onClose={closeReportModal}
                />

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
                    onReportStudent={openStudentReport}
                    loading={conversationLoading}
                    loadError={conversationError}
                />

            )}
                        {/* SESSION PROPOSAL MODAL */}
            {sessionProposalPost && (

                <div
                    className="exchange-modal-overlay"
                    onClick={() => {
                        if (!sessionProposalLoading) {
                            setSessionProposalPost(null);
                        }
                    }}
                >

                    <div
                        className="exchange-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="session-proposal-title"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* Modal header */}
                        <div className="exchange-modal-header">

                            <h3 id="session-proposal-title">
                                Propose a Session
                            </h3>

                            <button
                                type="button"
                                className="exchange-close-btn"
                                aria-label="Close proposal form"
                                onClick={() => setSessionProposalPost(null)}
                                disabled={sessionProposalLoading}
                            >
                                &times;
                            </button>

                        </div>

                        <p className="exchange-modal-subtitle">
                            Propose a session with{" "}
                            <strong>
                                {sessionProposalPost.authorName || "this student"}
                            </strong>.
                        </p>

                        {/* Session proposal form */}
                        <form
                            className="exchange-form"
                            onSubmit={handleSessionProposalSubmit}
                        >

                            <label htmlFor="session-scheduled-at">
                                Date and time
                            </label>

                            <input
                                id="session-scheduled-at"
                                type="datetime-local"
                                value={sessionScheduledAt}
                                onChange={(e) =>
                                    setSessionScheduledAt(e.target.value)
                                }
                                disabled={sessionProposalLoading}
                                required
                            />

                            <label htmlFor="session-details">
                                Session details
                            </label>

                            <textarea
                                id="session-details"
                                value={sessionDetails}
                                onChange={(e) =>
                                    setSessionDetails(e.target.value)
                                }
                                placeholder="Describe what you'd like to work on together..."
                                maxLength={2000}
                                rows={4}
                                disabled={sessionProposalLoading}
                                required
                            />

                            {/* Proposal error */}
                            {sessionProposalError && (

                                <p
                                    className="exchange-error"
                                    role="alert"
                                >
                                    {sessionProposalError}
                                </p>

                            )}

                            {/* Form actions */}
                            <div className="exchange-form-actions">

                                <button
                                    type="button"
                                    className="exchange-cancel-btn"
                                    onClick={() =>
                                        setSessionProposalPost(null)
                                    }
                                    disabled={sessionProposalLoading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="exchange-submit-btn"
                                    disabled={sessionProposalLoading}
                                >
                                    {sessionProposalLoading
                                        ? "Sending..."
                                        : "Send Proposal"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


        </section>
    );
}

export default SkillExchange;
