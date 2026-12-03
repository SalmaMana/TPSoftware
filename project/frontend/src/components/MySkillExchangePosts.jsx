
import { useEffect, useState } from "react";
import { getAllPosts } from "../services/postService";

function MySkillExchangePosts({ token, studentId }) {
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadMyPosts() {
            if (!token || studentId == null) {
                setPosts([]);
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError("");

                const response = await getAllPosts(token);

                const allPosts = Array.isArray(response)
                    ? response
                    : Array.isArray(response?.content)
                        ? response.content
                        : Array.isArray(response?.posts)
                            ? response.posts
                            : [];

                // Keep only posts belonging to the logged-in student.
                const myPosts = allPosts.filter((post) => {
                    const authorId =
                        post.authorId ??
                        post.studentId ??
                        post.userId ??
                        post.author?.userId ??
                        post.author?.id;

                    return (
                        authorId != null &&
                        String(authorId) === String(studentId)
                    );
                });

                setPosts(myPosts);
            } catch (err) {
                setError(err.message || "Unable to load your posts.");
            } finally {
                setIsLoading(false);
            }
        }

        loadMyPosts();
    }, [token, studentId]);

    function getPostType(post) {
    const type = post.postType ?? post.type;

    if (type === "HAVE") {
        return "Offering a skill";
    }

    if (type === "NEED") {
        return "Seeking a skill";
    }

    return "Publication";
    }
    function getPostTitle(post) {
        return post.title || post.name || "Untitled post";
    }

    function getPostDescription(post) {
        return post.description || post.content || "No description provided.";
    }

    return (
        <section className="profile-section my-posts-section">
            <h2>My Skill Exchange Posts</h2>

            {isLoading ? (
                <p>Loading your posts...</p>
            ) : error ? (
                <div className="profile-error-message" role="alert">
                    {error}
                </div>
            ) : posts.length === 0 ? (
                <div className="my-posts-empty">
                    <h3>No posts yet</h3>
                    <p>
                        Your Skill Exchange posts will appear here
                        once you publish one.
                    </p>
                </div>
            ) : (
                <div className="my-posts-list">
                    {posts.map((post, index) => (
                        <article
                            className="my-post-card"
                            key={post.id ?? post.postId ?? index}
                        >
                            <div className="my-post-header">
                                <span
                                   className={`my-post-type ${String(
                                   post.postType ?? post.type ?? ""
                                   ).toLowerCase()}`}
                                >
                                    {getPostType(post)}
                                </span>

                                {post.status && (
                                    <span className="my-post-status">
                                        {String(post.status).replaceAll("_", " ")}
                                    </span>
                                )}
                            </div>

                            <h3>{getPostTitle(post)}</h3>

                            <p className="my-post-description">
                                {getPostDescription(post)}
                            </p>

                            {post.category && (
                                <span className="my-post-category">
                                    {String(post.category).replaceAll("_", " ")}
                                </span>
                            )}

                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default MySkillExchangePosts;
