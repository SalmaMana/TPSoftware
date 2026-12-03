
import { useState, useEffect, useRef } from "react";
import "./MessagingModal.css";
import { Send, Flag, X } from "lucide-react";

function MessagingModal({
    student,
    currentStudent,
    messages = [],
    onSendMessage,
    onReportStudent,
    onClose,
    loading = false,
    loadError = ""
}) {
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);

    const messagesEndRef = useRef(null);

    const studentName = student?.name || "Student";

    // Automatically scroll down when messages change.
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    // Close the modal when Escape is pressed.
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    // Update the message input.
    function handleChange(event) {
        setMessage(event.target.value);
        setError("");
    }

    // Validate and send a message asynchronously.
    async function handleSend(event) {
        event.preventDefault();

        if (sending || loading || loadError) {
            return;
        }

        const content = message.trim();

        if (!content) {
            setError("Please enter a message.");
            return;
        }

        if (content.length > 500) {
            setError("Messages cannot exceed 500 characters.");
            return;
        }

        setSending(true);
        setError("");

        try {
            await onSendMessage(content);

            // Clear the input only after successful sending.
            setMessage("");
        } catch (err) {
            setError(
                err.message || "Failed to send the message."
            );
        } finally {
            setSending(false);
        }
    }

    // Convert a message date into a readable time.
    function formatTime(date) {
        if (!date) {
            return "";
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "";
        }

        return parsedDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    return (
        <div
            className="messaging-overlay"
            onClick={onClose}
        >
            <div
                className="messaging-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="messaging-title"
                onClick={(event) => event.stopPropagation()}
            >
                {/* Conversation header */}
                <div className="messaging-header">
                    <div
                        className="messaging-avatar"
                        aria-hidden="true"
                    >
                        {studentName.charAt(0).toUpperCase()}
                    </div>

                    <div className="messaging-student">
                        <h3 id="messaging-title">
                            {studentName}
                        </h3>

                        <span>The Knowledge Exchange</span>
                    </div>

                    {/* Report inappropriate student behaviour */}
                    {typeof onReportStudent === "function" &&
                        student?.id != null &&
                        currentStudent?.id != null &&
                        String(student.id) !== String(currentStudent.id) && (

                        <button
                            type="button"
                            className="report-cancel-button"
                            title="Report inappropriate student behaviour"
                            style={{
                                color: "#b91c1c",
                                backgroundColor: "#fff7f7",
                                borderColor: "#fecaca",
                                fontSize: "12px",
                                padding: "8px 12px"
                            }}
                            onClick={() => onReportStudent(student)}
                        >
                            <Flag size={14} strokeWidth={1.5} />
                                Report
                        </button>

                    )}

                    <button
                        type="button"
                        className="messaging-close"
                        aria-label="Close conversation"
                        onClick={onClose}
                    >
                        <X size={21} strokeWidth={1.5} />
                    </button>
                </div>

                {/* Conversation messages */}
                <div
                    className="messaging-history"
                    aria-live="polite"
                    aria-relevant="additions"
                >
                    {loading && (
                        <div className="messaging-empty">
                            <h4>Loading messages...</h4>
                            <p>Please wait.</p>
                        </div>
                    )}

                    {loadError && (
                        <p
                            className="messaging-error"
                            role="alert"
                        >
                            {loadError}
                        </p>
                    )}

                    {!loading &&
                        !loadError &&
                        messages.length === 0 && (
                            <div className="messaging-empty">
                                <h4>Start a conversation</h4>

                                <p>
                                    Send a message to {studentName}
                                    {" "}to discuss skills and learning.
                                </p>
                            </div>
                        )}

                    {!loading &&
                        !loadError &&
                        messages.map((item, index) => {
                            // Compare IDs as strings to avoid
                            // number-versus-string mismatches.
                            const isSent =
                                String(item.senderId) ===
                                String(currentStudent?.id);

                            const formattedTime = formatTime(item.sentAt);

                            return (
                                <div
                                    key={
                                        item.messageId ??
                                        `${item.sentAt || "message"}-${index}`
                                    }
                                    className={`messaging-message ${
                                        isSent ? "sent" : "received"
                                    }`}
                                >
                                    <div className="messaging-bubble">
                                        {item.content}
                                    </div>

                                    {formattedTime && (
                                        <span className="messaging-time">
                                            {formattedTime}
                                        </span>
                                    )}
                                </div>
                            );
                        })}

                    <div ref={messagesEndRef} />
                </div>

                {/* Validation and sending errors */}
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
                        <Send size={18} strokeWidth={1.5} />
                            {sending ? "Sending..." : "Send"}
                    </button>
                </form>

                {/* Character counter */}
                <div className="messaging-counter">
                    {message.length}/500
                </div>
            </div>
        </div>
    );
}

export default MessagingModal;
