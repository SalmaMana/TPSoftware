
import { useEffect, useState } from "react";
import { getStudentReviews } from "../services/reviewService";
import "./StudentReviews.css";

function StudentReviews({ studentId, token }) {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!studentId || !token) {
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function fetchReviews() {
            try {
                setLoading(true);
                setError("");

                const response = await getStudentReviews(studentId, token);

                if (!cancelled) {
                    setReviews(Array.isArray(response) ? response : []);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load reviews.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchReviews();

        return () => {
            cancelled = true;
        };
    }, [studentId, token]);

    function renderStars(rating) {
        const numericRating = Number(rating) || 0;

        return (
            <span className="review-stars" aria-label={`${numericRating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <span
                        key={star}
                        className={star <= numericRating ? "star-filled" : "star-empty"}
                    >
                        ★
                    </span>
                ))}
            </span>
        );
    }

    return (
        <section className="student-reviews-section">
            <div className="student-reviews-heading">
                <div>
                    <h2>Reviews & Feedback</h2>
                    <p>Feedback from students you've worked with.</p>
                </div>

                <span className="reviews-count">
                    {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </span>
            </div>

            {loading && (
                <p className="reviews-loading">Loading reviews...</p>
            )}

            {!loading && error && (
                <div className="reviews-error">
                    <p>{error}</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                    >
                        Retry
                    </button>
                </div>
            )}

            {!loading && !error && reviews.length === 0 && (
                <div className="reviews-empty">
                    <div className="reviews-empty-icon">★</div>
                    <h3>No reviews yet</h3>
                    <p>
                        Reviews from completed skill exchanges will appear here.
                    </p>
                </div>
            )}

            {!loading && !error && reviews.length > 0 && (
                <div className="reviews-list">
                    {reviews.map((review) => (
                        <article
                            className="review-card"
                            key={review.reviewId}
                        >
                            <div className="review-card-header">
                                <div className="review-avatar">
                                    {(review.reviewerName || "S")
                                        .trim()
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <div className="review-reviewer-info">
                                    <h3>
                                        {review.reviewerName || "Student"}
                                    </h3>

                                    <div className="review-rating">
                                        {renderStars(review.rating)}
                                        <span className="review-rating-number">
                                            {review.rating}/5
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {review.comment?.trim() ? (
                                <p className="review-comment">
                                    {review.comment}
                                </p>
                            ) : (
                                <p className="review-no-comment">
                                    No written comment.
                                </p>
                            )}

                            <span className="review-session">
                                Skill exchange session #{review.sessionId}
                            </span>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default StudentReviews;
