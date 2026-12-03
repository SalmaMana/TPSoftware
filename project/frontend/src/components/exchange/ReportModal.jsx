
import { useState, useEffect, useRef } from "react";

import {
    reportPost,
    reportStudent
} from "../../services/reportService";

import "./ReportModal.css";


// Reasons available when reporting a publication.
const POST_REASONS = [
    "Inappropriate content",
    "Misleading information",
    "Spam or advertising",
    "Offensive language",
    "Irrelevant publication",
    "Other"
];


// Reasons available when reporting a student.
const STUDENT_REASONS = [
    "Inappropriate behaviour",
    "Harassment or bullying",
    "Offensive messages",
    "Spam",
    "Dishonest behaviour",
    "Other"
];


function ReportModal({
    type,
    targetId,
    targetName,
    targetDescription,
    token,
    onClose
}) {

    // ==========================================
    // 1. COMPONENT STATE
    // ==========================================

    const [reason, setReason] = useState("");
    const [details, setDetails] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const submittingRef = useRef(false);


    // ==========================================
    // 2. DETERMINE REPORT TYPE
    // ==========================================

    const isPost = type === "post";

    const reasons = isPost
        ? POST_REASONS
        : STUDENT_REASONS;

    const title = isPost
        ? "Report Publication"
        : "Report Student";


    // Combine the selected reason and additional details.
    // The backend accepts one reason field of 1000 characters.

    const fullReason = details.trim()
        ? `${reason}: ${details.trim()}`
        : reason;

    const remainingCharacters = Math.max(
        0,
        1000 - reason.length - (reason ? 2 : 0)
    );


    // ==========================================
    // 3. CLOSE MODAL
    // ==========================================

    function handleClose() {

        if (!submittingRef.current) {
            onClose();
        }

    }


    // Close the modal when Escape is pressed.
    useEffect(() => {

        function handleKeyDown(event) {

            if (
                event.key === "Escape" &&
                !submittingRef.current
            ) {

                event.stopImmediatePropagation();
                onClose();

            }

        }

        window.addEventListener(
            "keydown",
            handleKeyDown,
            true
        );

        return () => {

            window.removeEventListener(
                "keydown",
                handleKeyDown,
                true
            );

        };

    }, [onClose]);


    // ==========================================
    // 4. SUBMIT REPORT
    // ==========================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (submittingRef.current || success) {
            return;
        }

        setError("");

        // Verify report type.
        if (type !== "post" && type !== "student") {

            setError("Invalid report type.");
            return;

        }

        // Verify authentication.
        if (!token) {

            setError(
                "You must be logged in to submit a report."
            );

            return;

        }

        // Verify the reported target.
        if (
            targetId == null ||
            !Number.isSafeInteger(Number(targetId)) ||
            Number(targetId) <= 0
        ) {

            setError("The reported item is unavailable.");
            return;

        }

        // Require a reporting reason.
        if (!reasons.includes(reason)) {

            setError("Please select a reason.");
            return;

        }

        // Require an explanation for the Other option.
        if (reason === "Other" && !details.trim()) {

            setError("Please describe the issue.");
            return;

        }

        // Respect the backend character limit.
        if (fullReason.length > 1000) {

            setError(
                "Your report cannot exceed 1000 characters."
            );

            return;

        }

        submittingRef.current = true;
        setSubmitting(true);

        try {

            if (isPost) {

                await reportPost(
                    Number(targetId),
                    fullReason,
                    token
                );

            } else {

                await reportStudent(
                    Number(targetId),
                    fullReason,
                    token
                );

            }

            // Display confirmation only after API success.
            setSuccess(true);

        } catch (err) {

            setError(
                err.message || "Unable to submit your report."
            );

        } finally {

            submittingRef.current = false;
            setSubmitting(false);

        }

    }


    // ==========================================
    // 5. REPORT MODAL INTERFACE
    // ==========================================

    return (

        <div
            className="report-overlay"
            onClick={(event) => {

                event.stopPropagation();

                if (event.target === event.currentTarget) {
                    handleClose();
                }

            }}
        >

            <div
                className="report-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="report-modal-title"
                onClick={(event) => event.stopPropagation()}
            >

                {/* MODAL HEADER */}

                <div className="report-header">

                    <div
                        className="report-header-icon"
                        aria-hidden="true"
                    >
                        ⚑
                    </div>

                    <div className="report-heading">

                        <h3 id="report-modal-title">
                            {success ? "Report Submitted" : title}
                        </h3>

                        <p>
                            Help us maintain a safe campus community.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="report-close"
                        aria-label="Close report form"
                        onClick={handleClose}
                        disabled={submitting}
                    >
                        &times;
                    </button>

                </div>


                {success ? (

                    /* SUCCESS CONFIRMATION */

                    <div
                        className="report-success"
                        role="status"
                    >

                        <div className="report-success-icon">
                            ✓
                        </div>

                        <h3>Thank you for your report.</h3>

                        <p>
                            Your report has been submitted
                            successfully. A platform administrator
                            will review the information.
                        </p>

                        <button
                            type="button"
                            className="report-done-button"
                            onClick={handleClose}
                        >
                            Done
                        </button>

                    </div>

                ) : (

                    /* REPORT FORM */

                    <form
                        className="report-form"
                        onSubmit={handleSubmit}
                    >

                        {/* REPORTED TARGET */}

                        <div className="report-target">

                            <span>
                                {isPost
                                    ? "REPORTING PUBLICATION"
                                    : "REPORTING STUDENT"}
                            </span>

                            <strong>
                                {targetName ||
                                    (isPost
                                        ? "Selected publication"
                                        : "Selected student")}
                            </strong>

                            {targetDescription && (

                                <p>{targetDescription}</p>

                            )}

                        </div>


                        {/* REPORT REASON */}

                        <div className="report-field">

                            <label htmlFor="report-reason">

                                Reason for reporting
                                <span className="report-required">
                                    *
                                </span>

                            </label>

                            <select
                                id="report-reason"
                                value={reason}
                                onChange={(event) => {

                                    setReason(event.target.value);
                                    setError("");

                                }}
                                disabled={submitting}
                                required
                                autoFocus
                            >

                                <option value="">
                                    Select a reason
                                </option>

                                {reasons.map((item) => (

                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {item}
                                    </option>

                                ))}

                            </select>

                        </div>


                        {/* ADDITIONAL DETAILS */}

                        <div className="report-field">

                            <label htmlFor="report-details">

                                Additional details

                                {reason === "Other" ? (

                                    <span className="report-required">
                                        *
                                    </span>

                                ) : (

                                    <small> (optional)</small>

                                )}

                            </label>

                            <textarea
                                id="report-details"
                                value={details}
                                onChange={(event) => {

                                    setDetails(event.target.value);
                                    setError("");

                                }}
                                placeholder="Describe the issue..."
                                rows={5}
                                maxLength={remainingCharacters}
                                disabled={submitting}
                                required={reason === "Other"}
                            />

                            <span className="report-counter">
                                {fullReason.length}/1000 characters
                            </span>

                        </div>


                        {/* MODERATION NOTICE */}

                        <div className="report-notice">

                            <span aria-hidden="true">ⓘ</span>

                            <p>
                                Your report will be reviewed by
                                a platform administrator.
                                Please provide accurate information
                                and use this feature responsibly.
                            </p>

                        </div>


                        {/* ERROR MESSAGE */}

                        {error && (

                            <p
                                className="report-error"
                                role="alert"
                            >
                                {error}
                            </p>

                        )}


                        {/* FORM ACTIONS */}

                        <div className="report-actions">

                            <button
                                type="button"
                                className="report-cancel-button"
                                onClick={handleClose}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="report-submit-button"
                                disabled={
                                    submitting ||
                                    !reason ||
                                    fullReason.length > 1000 ||
                                    (
                                        reason === "Other" &&
                                        !details.trim()
                                    )
                                }
                            >

                                {submitting
                                    ? "Submitting..."
                                    : "Submit Report"}

                            </button>

                        </div>

                    </form>

                )}

            </div>

        </div>

    );

}

export default ReportModal;
