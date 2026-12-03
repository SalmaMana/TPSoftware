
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

    // =================================================
    // 1. COMPONENT STATE
    // =================================================

    // Store the student's sessions and reviews.
    const [sessions, setSessions] = useState([]);
    const [reviewedSessionIds, setReviewedSessionIds] = useState([]);

    // Loading and error states.
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reviewsError, setReviewsError] = useState("");

    // Review form states.
    const [activeSessionId, setActiveSessionId] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    // Review submission states.
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // Session action states.
    const [sessionActionLoading, setSessionActionLoading] = useState(null);
    const [sessionActionError, setSessionActionError] = useState("");


    // =================================================
    // 2. LOAD SESSIONS AND REVIEWS
    // =================================================

    const loadData = async () => {

        try {

            setLoading(true);
            setError("");
            setReviewsError("");

            // Retrieve sessions and reviews independently.
            // If the Reviews API fails, sessions remain accessible.
            const [sessionsResult, reviewsResult] =
                await Promise.allSettled([
                    getMySessions(token),
                    getMyReviews(token)
                ]);

            // Handle the sessions response.
            if (
                sessionsResult.status === "fulfilled" &&
                Array.isArray(sessionsResult.value)
            ) {

                setSessions(sessionsResult.value);

            } else {

                setSessions([]);

                setError(
                    sessionsResult.reason?.message ||
                    "Unable to load your sessions."
                );

            }

            // Handle the reviews response separately.
            if (
                reviewsResult.status === "fulfilled" &&
                Array.isArray(reviewsResult.value)
            ) {

                const reviewedIds = reviewsResult.value.map(
                    review => String(review.sessionId)
                );

                setReviewedSessionIds(reviewedIds);

            } else {

                setReviewedSessionIds([]);

                setReviewsError(
                    "Unable to retrieve your reviews. " +
                    "Your sessions are still available, " +
                    "but review submission is temporarily disabled."
                );

            }

        } catch (err) {

            console.error("Error loading sessions:", err);

            setError(
                err.message || "Unable to load your sessions."
            );

        } finally {

            setLoading(false);

        }

    };


    // Load the student's data when the component opens.
    useEffect(() => {

        loadData();

    }, [token]);


    // =================================================
    // 3. ACCEPT A SESSION
    // =================================================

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


    // =================================================
    // 4. REJECT A SESSION
    // =================================================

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


    // =================================================
    // 5. COMPLETE A SESSION
    // =================================================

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


    // =================================================
    // 6. CANCEL A SESSION
    // =================================================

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


    // =================================================
    // 7. REVIEW FORM MANAGEMENT
    // =================================================

    // Open the review form.
    const openReviewForm = (sessionId) => {

        // Prevent review submission if existing reviews
        // could not be retrieved.
        if (reviewsError) return;

        setActiveSessionId(sessionId);
        setRating(5);
        setComment("");
        setSubmitError("");

    };


    // Close the review form.
    const closeReviewForm = () => {

        setActiveSessionId(null);
        setRating(5);
        setComment("");
        setSubmitError("");

    };


    // =================================================
    // 8. SUBMIT A REVIEW
    // =================================================

    const handleSubmitReview = async (event, sessionId) => {

        event.preventDefault();

        // Review information must be available.
        if (reviewsError) {

            setSubmitError(
                "Review information is temporarily unavailable."
            );

            return;

        }

        // Prevent repeated submissions.
        if (submitting) return;

        // Prevent duplicate reviews.
        if (reviewedSessionIds.includes(String(sessionId))) {

            setSubmitError(
                "You have already reviewed this session."
            );

            return;

        }

        // Validate the rating.
        if (rating < 1 || rating > 5) {

            setSubmitError(
                "Please select a rating between 1 and 5."
            );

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

            // Mark this session as reviewed.
            setReviewedSessionIds(previous => [
                ...previous,
                String(sessionId)
            ]);

            closeReviewForm();

            // Notify the parent component to refresh profile data.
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


    // =================================================
    // 9. DATE FORMATTING
    // =================================================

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


    // =================================================
    // 10. LOADING STATE
    // =================================================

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


    // =================================================
    // 11. SESSIONS ERROR STATE
    // =================================================

    // Only display this full-page error when retrieving
    // the sessions themselves has failed.

    if (error) {

        return (

            <section className="my-sessions">

                <h2>My Sessions</h2>

                <p className="sessions-error" role="alert">

                    {error}

                </p>

                <button
                    type="button"
                    className="sessions-retry-button"
                    onClick={loadData}
                >

                    Try Again

                </button>

            </section>

        );

    }


    // =================================================
    // 12. MAIN USER INTERFACE
    // =================================================

    return (

        <section className="my-sessions">

            {/* PAGE HEADER */}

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

                    {sessions.length === 1
                        ? "session"
                        : "sessions"}

                </span>

            </div>


            {/* REVIEWS API ERROR */}

            {/* A review error does not block the sessions page. */}

            {reviewsError && (

                <div role="alert">

                    <p className="sessions-error">

                        {reviewsError}

                    </p>

                    <button
                        type="button"
                        className="sessions-retry-button"
                        onClick={loadData}
                    >

                        Retry

                    </button>

                </div>

            )}


            {/* SESSION ACTION ERROR */}

            {sessionActionError && (

                <p
                    className="sessions-error"
                    role="alert"
                >

                    {sessionActionError}

                </p>

            )}


            {/* EMPTY STATE */}

            {sessions.length === 0 ? (

                <div className="sessions-empty">

                    <h3>No sessions yet</h3>

                    <p>
                        Your skill exchange sessions will appear here.
                    </p>

                </div>

            ) : (


                /* SESSION LIST */

                <div className="sessions-list">

                    {sessions.map(session => {

                        const sessionId = session.sessionId;

                        // Determine whether the student has
                        // already submitted a review.
                        const isReviewed =
                            reviewedSessionIds.includes(
                                String(sessionId)
                            );

                        const isCompleted =
                            session.status === "COMPLETED";

                        // Identify the current student's role.
                        const isProposer =
                            String(session.proposerId) ===
                            String(studentId);

                        const isIncoming = !isProposer;

                        const isPending =
                            session.status === "PENDING";

                        // Determine whether the review form is open.
                        const isFormOpen =
                            String(activeSessionId) ===
                            String(sessionId);

                        // Identify the other participant.
                        const partnerName = isProposer
                            ? session.receiverName
                            : session.proposerName;


                        return (

                            <article
                                className="session-card"
                                key={sessionId}
                            >


                                {/* SESSION INFORMATION */}

                                <div className="session-card-header">

                                    <div>

                                        <h3>

                                            Session with{" "}

                                            {partnerName ||
                                                "Your exchange partner"}

                                        </h3>

                                        <p className="session-date">

                                            {formatDate(
                                                session.scheduledAt
                                            )}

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


                                {/* SESSION DESCRIPTION */}

                                {session.details && (

                                    <p className="session-details">

                                        {session.details}

                                    </p>

                                )}


                                {/* INCOMING SESSION PROPOSAL */}

                                {isIncoming && isPending && (

                                    <div className="session-actions">

                                        <p>
                                            This student has proposed
                                            a session to you.
                                        </p>

                                        <button
                                            type="button"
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
                                            type="button"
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


                                {/* SESSION LIFECYCLE ACTIONS */}

                                {(session.status === "PENDING" ||
                                    session.status === "ACCEPTED") && (

                                    <div className="session-actions">

                                        {session.status === "ACCEPTED" && (

                                            <button
                                                type="button"
                                                className="complete-session-button"
                                                onClick={() =>
                                                    handleCompleteSession(
                                                        sessionId
                                                    )
                                                }
                                                disabled={
                                                    sessionActionLoading !== null
                                                }
                                            >

                                                Complete Session

                                            </button>

                                        )}

                                        <button
                                            type="button"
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


                                {/* REVIEW ACTIONS */}

                                <div className="session-actions">

                                    {reviewsError ? (

                                        <p className="review-unavailable">

                                            Review information is
                                            temporarily unavailable.

                                        </p>

                                    ) : isCompleted && isReviewed ? (

                                        <span className="review-completed">

                                            You have already reviewed
                                            this session.

                                        </span>

                                    ) : isCompleted ? (

                                        <button
                                            type="button"
                                            className="leave-review-button"
                                            onClick={() =>
                                                openReviewForm(sessionId)
                                            }
                                        >

                                            Leave a Review

                                        </button>

                                    ) : (

                                        <p className="review-unavailable">

                                            You can review this session
                                            once it is completed.

                                        </p>

                                    )}

                                </div>


                                {/* REVIEW FORM */}

                                {isFormOpen &&
                                    isCompleted &&
                                    !isReviewed &&
                                    !reviewsError && (

                                    <form
                                        className="session-review-form"
                                        onSubmit={(event) =>
                                            handleSubmitReview(
                                                event,
                                                sessionId
                                            )
                                        }
                                    >

                                        <h4>Review this exchange</h4>

                                        <label>

                                            Your rating

                                        </label>


                                        {/* STAR RATING */}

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
                                                    aria-pressed={
                                                        rating === value
                                                    }
                                                    disabled={submitting}
                                                >

                                                    ★

                                                </button>

                                            ))}

                                            <span>

                                                {rating}/5

                                            </span>

                                        </div>


                                        {/* REVIEW COMMENT */}

                                        <label
                                            htmlFor={`review-comment-${sessionId}`}
                                        >

                                            Comment (optional)

                                        </label>

                                        <textarea
                                            id={`review-comment-${sessionId}`}
                                            value={comment}
                                            onChange={(event) =>
                                                setComment(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Share your experience..."
                                            maxLength={1000}
                                            rows={4}
                                            disabled={submitting}
                                        />

                                        <small>

                                            {comment.length}/1000 characters

                                        </small>


                                        {/* REVIEW SUBMISSION ERROR */}

                                        {submitError && (

                                            <p
                                                className="sessions-error"
                                                role="alert"
                                            >

                                                {submitError}

                                            </p>

                                        )}


                                        {/* REVIEW FORM BUTTONS */}

                                        <div className="review-form-actions">

                                            <button
                                                type="submit"
                                                className="submit-review-button"
                                                disabled={
                                                    submitting ||
                                                    Boolean(reviewsError)
                                                }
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
