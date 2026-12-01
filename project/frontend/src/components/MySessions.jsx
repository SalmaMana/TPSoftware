
import { useEffect, useState } from "react";

import {
    getMySessions,
    acceptSession,
    rejectSession,
    completeSession,
    cancelSession
} from "../services/sessionService";

import {
    getMyReviews,
    createReview
} from "../services/reviewService";

import "./MySessions.css";

function MySessions({ token, studentId, onReviewSubmitted }) {

    // Store the student's sessions and reviews
    const [sessions, setSessions] = useState([]);
    const [reviewedSessionIds, setReviewedSessionIds] = useState([]);

    // Loading and error states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Review form states
    const [activeSessionId, setActiveSessionId] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    // Review submission states
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // Session action states
    const [sessionActionLoading, setSessionActionLoading] = useState(null);
    const [sessionActionError, setSessionActionError] = useState("");

    // Reload sessions and reviews
    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [sessionsData, reviewsData] = await Promise.all([
                getMySessions(token),
                getMyReviews(token)
            ]);

            setSessions(Array.isArray(sessionsData) ? sessionsData : []);

            const reviewedIds = Array.isArray(reviewsData)
                ? reviewsData.map(review => String(review.sessionId))
                : [];

            setReviewedSessionIds(reviewedIds);

        } catch (err) {
            console.error("Error loading sessions:", err);
            setError(err.message || "Unable to load your sessions.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [token]);

    // Accept an incoming proposal
    const handleAcceptSession = async (sessionId) => {
        try {
            setSessionActionLoading(sessionId);
            setSessionActionError("");

            await acceptSession(sessionId, token);

            await loadData();

        } catch (err) {
            console.error("Error accepting session:", err);
            setSessionActionError(
                err.message || "Unable to accept this session."
            );
        } finally {
            setSessionActionLoading(null);
        }
    };

    // Reject an incoming proposal
    const handleRejectSession = async (sessionId) => {
        try {
            setSessionActionLoading(sessionId);
            setSessionActionError("");

            await rejectSession(sessionId, token);

            await loadData();

        } catch (err) {
            console.error("Error rejecting session:", err);
            setSessionActionError(
                err.message || "Unable to reject this session."
            );
        } finally {
            setSessionActionLoading(null);
        }
    };

    // Complete an accepted session
    const handleCompleteSession = async (sessionId) => {
        try {
            setSessionActionLoading(sessionId);
            setSessionActionError("");

            await completeSession(sessionId, token);
            await loadData();

        } catch (err) {
            console.error("Error completing session:", err);
            setSessionActionError(
                err.message || "Unable to complete this session."
            );
        } finally {
            setSessionActionLoading(null);
        }
    };

    // Cancel a session
    const handleCancelSession = async (sessionId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this session?"
        );

        if (!confirmed) return;

        try {
            setSessionActionLoading(sessionId);
            setSessionActionError("");

            await cancelSession(sessionId, token);
            await loadData();

        } catch (err) {
            console.error("Error cancelling session:", err);
            setSessionActionError(
                err.message || "Unable to cancel this session."
            );
        } finally {
            setSessionActionLoading(null);
        }
    };


    // Open the review form
    const openReviewForm = (sessionId) => {
        setActiveSessionId(sessionId);
        setRating(5);
        setComment("");
        setSubmitError("");
    };

    // Close the review form
    const closeReviewForm = () => {
        setActiveSessionId(null);
        setRating(5);
        setComment("");
        setSubmitError("");
    };

    // Submit a review
    const handleSubmitReview = async (event, sessionId) => {
        event.preventDefault();

        if (rating < 1 || rating > 5) {
            setSubmitError("Please select a rating between 1 and 5.");
            return;
        }

        try {
            setSubmitting(true);
            setSubmitError("");

            await createReview(
                {
                    sessionId: sessionId,
                    rating: rating,
                    comment: comment.trim()
                },
                token
            );

            setReviewedSessionIds(previous => [
                ...previous,
                String(sessionId)
            ]);

            closeReviewForm();

            if (onReviewSubmitted) {
                onReviewSubmitted();
            }

        } catch (err) {
            console.error("Error submitting review:", err);
            setSubmitError(
                err.message || "Unable to submit your review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Display a readable date
    const formatDate = (dateValue) => {
        if (!dateValue) {
            return "Date not specified";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date not available";
        }

        return date.toLocaleString();
    };

    // Loading state
    if (loading) {
        return (
            <section className="my-sessions">
                <h2>My Sessions</h2>
                <p className="sessions-message">
                    Loading your sessions...
                </p>
            </section>
        );
    }

    // Error state
    if (error) {
        return (
            <section className="my-sessions">
                <h2>My Sessions</h2>

                <p className="sessions-error">
                    {error}
                </p>

                <button
                    className="sessions-retry-button"
                    onClick={loadData}
                >
                    Try Again
                </button>
            </section>
        );
    }

    return (
        <section className="my-sessions">

            <div className="sessions-header">
                <div>
                    <h2>My Sessions</h2>
                    <p>
                        Manage your skill exchange sessions
                        and review completed exchanges.
                    </p>
                </div>

                <span className="sessions-count">
                    {sessions.length}{" "}
                    {sessions.length === 1 ? "session" : "sessions"}
                </span>
            </div>

            {sessionActionError && (
                <p className="sessions-error" role="alert">
                    {sessionActionError}
                </p>
            )}

            {sessions.length === 0 ? (

                <div className="sessions-empty">
                    <h3>No sessions yet</h3>
                    <p>
                        Your skill exchange sessions will appear here.
                    </p>
                </div>

            ) : (

                <div className="sessions-list">

                    {sessions.map(session => {

                        const sessionId = session.sessionId;

                        const isReviewed = reviewedSessionIds.includes(
                            String(sessionId)
                        );

                        const isCompleted =
                            session.status === "COMPLETED";

                        // Identify the other participant
                        const isProposer =
                            String(session.proposerId) === String(studentId);

                        const isIncoming =
                            !isProposer;

                        const isPending =
                            session.status === "PENDING";

                        const isFormOpen =
                            String(activeSessionId) === String(sessionId);

                        const partnerName = isProposer
                            ? session.receiverName
                            : session.proposerName;

                        return (

                            <article
                                className="session-card"
                                key={sessionId}
                            >

                                <div className="session-card-header">

                                    <div>
                                        <h3>
                                            Session with{" "}
                                            {partnerName || "Your exchange partner"}
                                        </h3>

                                        <p className="session-date">
                                            {formatDate(session.scheduledAt)}
                                        </p>
                                    </div>

                                    <span
                                        className={`session-status status-${String(
                                            session.status
                                        ).toLowerCase()}`}
                                    >
                                        {session.status}
                                    </span>

                                </div>

                                {session.details && (
                                    <p className="session-details">
                                        {session.details}
                                    </p>
                                )}

                                {/* Incoming proposal actions */}
                                {isIncoming && isPending && (

                                    <div className="session-actions">

                                        <p>
                                            This student has proposed
                                            a session to you.
                                        </p>

                                        <button
                                            className="accept-session-button"
                                            onClick={() =>
                                                handleAcceptSession(sessionId)
                                            }
                                            disabled={
                                                sessionActionLoading !== null
                                            }
                                        >
                                            {sessionActionLoading === sessionId
                                                ? "Processing..."
                                                : "Accept"}
                                        </button>

                                        <button
                                            className="reject-session-button"
                                            onClick={() =>
                                                handleRejectSession(sessionId)
                                            }
                                            disabled={
                                                sessionActionLoading !== null
                                            }
                                        >
                                            {sessionActionLoading === sessionId
                                                ? "Processing..."
                                                : "Reject"}
                                        </button>

                                    </div>

                                )}


                                {/* Session lifecycle actions */}
                                {(session.status === "PENDING" ||
                                    session.status === "ACCEPTED") && (

                                    <div className="session-actions">

                                        {session.status === "ACCEPTED" && (
                                            <button
                                                className="complete-session-button"
                                                onClick={() =>
                                                    handleCompleteSession(sessionId)
                                                }
                                                disabled={
                                                    sessionActionLoading !== null
                                                }
                                            >
                                                Complete Session
                                            </button>
                                        )}

                                        <button
                                            className="cancel-session-button"
                                            onClick={() =>
                                                handleCancelSession(sessionId)
                                            }
                                            disabled={
                                                sessionActionLoading !== null
                                            }
                                        >
                                            Cancel Session
                                        </button>

                                    </div>

                                )}



                                {/* Review actions */}
                                <div className="session-actions">

                                    {isCompleted && isReviewed ? (

                                        <span className="review-completed">
                                            You have already reviewed this session.
                                        </span>

                                    ) : isCompleted ? (

                                        <button
                                            className="leave-review-button"
                                            onClick={() =>
                                                openReviewForm(sessionId)
                                            }
                                        >
                                            Leave a Review
                                        </button>

                                    ) : (

                                        <p className="review-unavailable">
                                            You can review this session once it is completed.
                                        </p>

                                    )}

                                </div>

                                {/* Review form */}
                                {isFormOpen && isCompleted && !isReviewed && (

                                    <form
                                        className="session-review-form"
                                        onSubmit={(event) =>
                                            handleSubmitReview(event, sessionId)
                                        }
                                    >

                                        <h4>Review this exchange</h4>

                                        <label>
                                            Your rating
                                        </label>

                                        <div className="rating-selection">

                                            {[1, 2, 3, 4, 5].map(value => (

                                                <button
                                                    key={value}
                                                    type="button"
                                                    className={
                                                        value <= rating
                                                            ? "rating-star selected"
                                                            : "rating-star"
                                                    }
                                                    onClick={() =>
                                                        setRating(value)
                                                    }
                                                    aria-label={`Rate ${value} out of 5`}
                                                    aria-pressed={rating === value}
                                                >
                                                    ★
                                                </button>

                                            ))}

                                            <span>
                                                {rating}/5
                                            </span>

                                        </div>

                                        <label
                                            htmlFor={`review-comment-${sessionId}`}
                                        >
                                            Comment (optional)
                                        </label>

                                        <textarea
                                            id={`review-comment-${sessionId}`}
                                            value={comment}
                                            onChange={(event) =>
                                                setComment(event.target.value)
                                            }
                                            placeholder="Share your experience..."
                                            maxLength={1000}
                                            rows={4}
                                        />

                                        <small>
                                            {comment.length}/1000 characters
                                        </small>

                                        {submitError && (
                                            <p className="sessions-error">
                                                {submitError}
                                            </p>
                                        )}

                                        <div className="review-form-actions">

                                            <button
                                                type="submit"
                                                className="submit-review-button"
                                                disabled={submitting}
                                            >
                                                {submitting
                                                    ? "Submitting..."
                                                    : "Submit Review"}
                                            </button>

                                            <button
                                                type="button"
                                                className="cancel-review-button"
                                                onClick={closeReviewForm}
                                                disabled={submitting}
                                            >
                                                Cancel
                                            </button>

                                        </div>

                                    </form>

                                )}

                            </article>

                        );
                    })}

                </div>

            )}

        </section>
    );
}

export default MySessions;
