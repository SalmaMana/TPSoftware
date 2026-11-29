package ma.um6p.compusconnect;

import java.time.LocalDateTime;

// DTO used to return post information to the frontend.
public class PostResponse {

    private Long postId;
    private String title;
    private String description;
    private PostType postType;
    private String category;
    private LocalDateTime creationDate;

    // Information about the author.
    private Long authorId;
    private String authorName;

    // Convert a Post entity into a PostResponse DTO.
    public PostResponse(Post post) {

        this.postId = post.getPostId();
        this.title = post.getTitle();
        this.description = post.getDescription();
        this.postType = post.getPostType();
        this.category = post.getCategory();
        this.creationDate = post.getCreationDate();

        // Retrieve the author's ID and name.
        this.authorId = post.getAuthor().getUserId();
        this.authorName = post.getAuthor().getFullName();
    }

    public Long getPostId() {
        return postId;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public PostType getPostType() {
        return postType;
    }

    public String getCategory() {
        return category;
    }

    public LocalDateTime getCreationDate() {
        return creationDate;
    }

    public Long getAuthorId() {
        return authorId;
    }

    public String getAuthorName() {
        return authorName;
    }
}