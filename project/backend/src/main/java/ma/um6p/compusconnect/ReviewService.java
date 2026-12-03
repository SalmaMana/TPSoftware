
package ma.um6p.compusconnect;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final SessionRepository sessionRepository;
    private final StudentRepository studentRepository;

    // Constructor injection.
    public ReviewService(
            ReviewRepository reviewRepository,
            SessionRepository sessionRepository,
            StudentRepository studentRepository) {

        this.reviewRepository = reviewRepository;
        this.sessionRepository = sessionRepository;
        this.studentRepository = studentRepository;
    }

    // Submit a review after a completed session.
    @Transactional
    public ReviewResponse createReview(
            Long reviewerId, CreateReviewRequest request) {

        // 1. Retrieve the student writing the review.
        Student reviewer = studentRepository.findById(reviewerId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Student not found"));

        // 2. Retrieve the associated session.
        Session session = sessionRepository
                .findById(request.getSessionId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Session not found"));

        // 3. Verify that the reviewer participated in the session.
        boolean isProposer = session.getProposer()
                .getUserId().equals(reviewerId);

        boolean isReceiver = session.getReceiver()
                .getUserId().equals(reviewerId);

        if (!isProposer && !isReceiver) {
            throw new UnauthorizedActionException(
                    "You cannot review a session you did not participate in");
        }

        // 4. Only completed sessions can receive reviews.
        if (session.getStatus() != SessionStatus.COMPLETED) {
            throw new IllegalArgumentException(
                    "Only completed sessions can be reviewed");
        }

        // 5. Identify the student receiving the review.
        Student reviewedStudent;

        if (isProposer) {
            reviewedStudent = session.getReceiver();
        } else {
            reviewedStudent = session.getProposer();
        }

        // 6. Prevent students from reviewing themselves.
        if (reviewerId.equals(reviewedStudent.getUserId())) {
            throw new IllegalArgumentException(
                    "You cannot review yourself");
        }

        // 7. Prevent duplicate reviews.
        if (reviewRepository
                .existsBySession_SessionIdAndReviewer_UserId(
                        session.getSessionId(), reviewerId)) {

            throw new IllegalArgumentException(
                    "You have already reviewed this session");
        }

        // 8. Validate the rating.
        if (request.getRating() == null
                || request.getRating() < 1
                || request.getRating() > 5) {

            throw new IllegalArgumentException(
                    "Rating must be between 1 and 5");
        }

        // 9. Check for inappropriate content.
        if (containsInappropriateContent(request.getComment())) {
            throw new IllegalArgumentException(
                    "Review contains inappropriate content");
        }

        // 10. Create the review.
        Review review = new Review();

        review.setSession(session);
        review.setReviewer(reviewer);
        review.setReviewedStudent(reviewedStudent);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        // 11. Save the review.
        Review savedReview = reviewRepository.saveAndFlush(review);

        // 12. Recalculate the reviewed student's average rating.
        Double averageRating = reviewRepository
                .calculateAverageRating(reviewedStudent.getUserId());

        // 13. Update the student's average rating.
        reviewedStudent.setAverageRating(averageRating);

        studentRepository.save(reviewedStudent);

        // 14. Return the review response.
        return new ReviewResponse(savedReview);
    }

    // Retrieve all reviews RECEIVED by a student.
    @Transactional(readOnly = true)
    public List<ReviewResponse> getStudentReviews(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student not found");
        }

        return reviewRepository
                .findByReviewedStudent_UserId(studentId)
                .stream()
                .map(ReviewResponse::new)
                .toList();
    }

    // NEW: Retrieve all reviews WRITTEN by a student.
    @Transactional(readOnly = true)
    public List<ReviewResponse> getMyReviews(Long reviewerId) {

        if (!studentRepository.existsById(reviewerId)) {
            throw new ResourceNotFoundException("Student not found");
        }

        return reviewRepository
                .findByReviewer_UserId(reviewerId)
                .stream()
                .map(ReviewResponse::new)
                .toList();
    }

    // Detect basic inappropriate content.
    private boolean containsInappropriateContent(String comment) {

        if (comment == null || comment.isBlank()) {
            return false;
        }

        String normalizedComment = comment.toLowerCase(Locale.ROOT);

        String[] prohibitedWords = {
                "idiot",
                "stupid",
                "fuck",
                "bitch",
                "asshole",
                "moron"
        };

        String[] words = normalizedComment.split("[^\\p{L}\\p{N}]+");

        for (String word : words) {
            for (String prohibitedWord : prohibitedWords) {
                if (word.equals(prohibitedWord)) {
                    return true;
                }
            }
        }

        return false;
    }
}
