import { useState, useEffect, useRef } from "react";
import "./MessagingModal.css";

function MessagingModal({
    student,
    currentStudent,
    messages,
    onSendMessage,
    onClose,
    loading = false,
    loadError = ""
}) {

    // Store the message currently being written.
    const [message, setMessage] = useState("");

    // Store validation and backend errors.
    const [error, setError] = useState("");

    // Indicate whether a message is being sent.
    const [sending, setSending] = useState(false);

    // Reference to the bottom of the conversation.
    const messagesEndRef = useRef(null);

    // Automatically scroll down when messages change.
    useEffect(() => {

        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });

    }, [messages]);

    // Update the message input.
    function handleChange(e) {

        setMessage(e.target.value);
        setError("");
    }

    // Validate and send a message asynchronously.
    async function handleSend(e) {

        // Prevent the page from refreshing.
        e.preventDefault();

        // Prevent duplicate submissions.
        if (sending || loading || loadError) {
            return;
        }

        const content = message.trim();

        // Reject empty or whitespace-only messages.
        if (!content) {

            setError("Please enter a message.");
            return;
        }

        // Apply the frontend message length limit.
        if (content.length > 500) {

            setError(
                "Messages cannot exceed 500 characters."
            );

            return;
        }

        setSending(true);
        setError("");

        try {

            // Wait for the parent component to send
            // the message to the backend.
            await onSendMessage(content);

            // Clear the input only after successful sending.
            setMessage("");

        } catch (err) {

            // Preserve the message if sending fails.
            setError(
                err.message || "Failed to send the message."
            );

        } finally {

            setSending(false);
        }
    }

    // Convert the message date into a readable time.
    function formatTime(date) {

        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    return (

        // Close the modal when clicking outside it.
        <div
            className="messaging-overlay"
            onClick={onClose}
        >

            <div
                className="messaging-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="messaging-title"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Conversation header */}
                <div className="messaging-header">

                    {/* Student avatar */}
                    <div className="messaging-avatar">
                        {student.name?.charAt(0) || "?"}
                    </div>

                    {/* Student information */}
                    <div className="messaging-student">

                        <h3 id="messaging-title">
                            {student.name}
                        </h3>

                        <span>Student Exchange</span>

                    </div>

                    {/* Close the conversation */}
                    <button
                        className="messaging-close"
                        aria-label="Close conversation"
                        onClick={onClose}
                    >
                        &times;
                    </button>

                </div>

                {/* Conversation messages */}
                <div className="messaging-history">

                    {/* Display loading state */}
                    {loading && (

                        <div className="messaging-empty">

                            <h4>Loading messages...</h4>

                            <p>Please wait.</p>

                        </div>

                    )}

                    {/* Display conversation loading errors */}
                    {loadError && (

                        <p
                            className="messaging-error"
                            role="alert"
                        >
                            {loadError}
                        </p>

                    )}

                    {/* Display a message for new conversations */}
                    {!loading &&
                        !loadError &&
                        messages.length === 0 && (

                            <div className="messaging-empty">

                                <h4>Start a conversation</h4>

                                <p>
                                    Send a message to {student.name}
                                    {" "}to discuss skills and learning.
                                </p>

                            </div>

                        )}

                    {/* Display every message */}
                    {messages.map((item) => {

                        // Determine whether the current
                        // student sent this message.
                        const isSent =
                            item.senderId === currentStudent.id;

                        return (

                            <div
                                key={item.messageId}
                                className={`messaging-message ${
                                    isSent ? "sent" : "received"
                                }`}
                            >

                                {/* Message content */}
                                <div className="messaging-bubble">
                                    {item.content}
                                </div>

                                {/* Message timestamp */}
                                <span className="messaging-time">
                                    {formatTime(item.sentAt)}
                                </span>

                            </div>

                        );
                    })}

                    {/* Scroll target */}
                    <div ref={messagesEndRef} />

                </div>

                {/* Display validation and sending errors */}
                {error && (

                    <p
                        className="messaging-error"
                        role="alert"
                    >
                        {error}
                    </p>

                )}

                {/* Message composition form */}
                <form
                    className="messaging-form"
                    onSubmit={handleSend}
                >

                    <input
                        type="text"
                        placeholder="Write a message..."
                        aria-label="Write a message"
                        value={message}
                        onChange={handleChange}
                        maxLength={500}
                        disabled={sending || loading || !!loadError}
                        autoFocus
                    />

                    <button
                        type="submit"
                        disabled={
                            !message.trim() ||
                            sending ||
                            loading ||
                            !!loadError
                        }
                    >

                        {sending ? "Sending..." : "Send"}

                    </button>

                </form>

                {/* Display the number of typed characters */}
                <div className="messaging-counter">
                    {message.length}/500
                </div>

            </div>

        </div>
    );
}

export default MessagingModal;