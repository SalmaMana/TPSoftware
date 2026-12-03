
package ma.um6p.compusconnect;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;
    private final StudentRepository studentRepository;

    // Constructor injection.
    public ReviewController(
            ReviewService reviewService,
            StudentRepository studentRepository) {

        this.reviewService = reviewService;
        this.studentRepository = studentRepository;
    }

    // POST /api/reviews
    // Submit a review after a completed session.
    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
            @Valid @RequestBody CreateReviewRequest request,
            Authentication authentication) {

        Long reviewerId = getAuthenticatedStudentId(authentication);

        ReviewResponse response =
                reviewService.createReview(reviewerId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET /api/reviews/student/{studentId}
    // Retrieve reviews received by a particular student.
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<ReviewResponse>> getStudentReviews(
            @PathVariable Long studentId) {

        List<ReviewResponse> reviews =
                reviewService.getStudentReviews(studentId);

        return ResponseEntity.ok(reviews);
    }

    // NEW: GET /api/reviews/my
    // Retrieve reviews written by the authenticated student.
    @GetMapping("/my")
    public ResponseEntity<List<ReviewResponse>> getMyReviews(
            Authentication authentication) {

        Long reviewerId = getAuthenticatedStudentId(authentication);

        List<ReviewResponse> reviews =
                reviewService.getMyReviews(reviewerId);

        return ResponseEntity.ok(reviews);
    }

    // Identify the currently authenticated student.
    private Long getAuthenticatedStudentId(
            Authentication authentication) {

        String email = authentication.getName();

        Student student = studentRepository.findByEmail(email);

        if (student == null) {
            throw new ResourceNotFoundException("Student not found");
        }

        return student.getUserId();
    }
}
