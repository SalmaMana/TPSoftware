
import { useEffect, useState } from "react";

import {
    getAdminReports,
    resolveAdminReport,
    getAdminStudents,
} from "../../services/adminService";

import "./AdminReports.css";


// =====================================================
// HELPER FUNCTIONS
// =====================================================

// Convert the backend date into a readable date and time.
function formatDate(value) {
    if (!value) return "Unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    return date.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}


// Identify whether a report concerns a post or a student.
function getReportType(report) {
    return report.postId != null ? "POST" : "STUDENT";
}


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function AdminReports({ token }) {

    // Reports and students retrieved from the backend.
    const [reports, setReports] = useState([]);
    const [students, setStudents] = useState([]);

    // Request states.
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Search and filtering.
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");

    // Report details and confirmation dialogs.
    const [selectedReport, setSelectedReport] = useState(null);
    const [reportToResolve, setReportToResolve] = useState(null);

    // Prevent repeated requests while resolving a report.
    const [resolving, setResolving] = useState(false);


    // =================================================
    // LOAD DATA FROM THE BACKEND
    // =================================================

    async function loadReports() {
        setLoading(true);
        setError("");

        try {
            // Reports are essential.
            // Student names are supplementary.
            const reportData = await getAdminReports(token);

            setReports(
                Array.isArray(reportData) ? reportData : []
            );

            try {
                const studentData = await getAdminStudents(token);

                setStudents(
                    Array.isArray(studentData) ? studentData : []
                );
            } catch {
                // Reports remain accessible even if student
                // information cannot be retrieved.
                setStudents([]);
            }

        } catch (err) {
            setError(
                err.message || "Unable to retrieve reports."
            );
        } finally {
            setLoading(false);
        }
    }


    // Load reports when the component opens.
    useEffect(() => {
        loadReports();
    }, [token]);


    // =================================================
    // STUDENT NAME RESOLUTION
    // =================================================

    function getStudentName(studentId) {

        if (studentId == null) {
            return "Unavailable";
        }

        const student = students.find(
            (item) =>
                String(item.studentId ?? item.userId ?? item.id) ===
                String(studentId)
        );

        return (
            student?.fullName ||
            student?.name ||
            `Student #${studentId}`
        );
    }


    // =================================================
    // DYNAMIC STATISTICS
    // =================================================

    const totalReports = reports.length;

    const pendingReports = reports.filter(
        (report) => !report.resolved
    ).length;

    const resolvedReports = reports.filter(
        (report) => report.resolved
    ).length;

    const publicationReports = reports.filter(
        (report) => report.postId != null
    ).length;

    const resolutionRate = totalReports
        ? Math.round((resolvedReports / totalReports) * 100)
        : 0;


    // =================================================
    // SEARCH AND FILTERING
    // =================================================

    const filteredReports = reports
        .filter((report) => {

            const query = search.trim().toLowerCase();

            const searchableContent = [
                report.id,
                report.reason,
                report.contentSnapshot,
                report.postId,
                report.reportedStudentId,
                report.reporterId,
                report.resolvedBy,
                getStudentName(report.reporterId),
                getStudentName(report.reportedStudentId),
                getReportType(report),
                report.resolved ? "resolved" : "pending",
            ]
                .filter((value) => value != null)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                searchableContent.includes(query);

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "PENDING" && !report.resolved) ||
                (statusFilter === "RESOLVED" && report.resolved);

            const matchesType =
                typeFilter === "ALL" ||
                getReportType(report) === typeFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesType
            );
        })

        // Pending reports appear first.
        // Within each group, newest reports appear first.
        .sort((a, b) => {

            if (a.resolved !== b.resolved) {
                return Number(a.resolved) - Number(b.resolved);
            }

            return new Date(b.createdAt) - new Date(a.createdAt);
        });


    function clearFilters() {
        setSearch("");
        setStatusFilter("ALL");
        setTypeFilter("ALL");
    }


    // =================================================
    // RESOLVE A REPORT
    // =================================================

    async function handleResolveReport() {

        if (!reportToResolve || resolving) return;

        setResolving(true);
        setError("");
        setSuccess("");

        try {
            // Send the PATCH request to the backend.
            await resolveAdminReport(
                token,
                reportToResolve.id
            );

            setSuccess(
                `Report #${reportToResolve.id} has been resolved successfully.`
            );

            // Close the confirmation and details dialogs.
            setReportToResolve(null);
            setSelectedReport(null);

            // Retrieve the updated reports from MySQL.
            await loadReports();

        } catch (err) {
            setError(
                err.message || "Unable to resolve this report."
            );
        } finally {
            setResolving(false);
        }
    }


    // =================================================
    // RENDER INTERFACE
    // =================================================

    return (

        <section className="arp-page">

            {/* PAGE HEADER */}

            <header className="arp-header">

                <div>

                    <div className="arp-eyebrow">
                        ADMINISTRATION / COMMUNITY SAFETY
                    </div>

                    <h1>Reports Management</h1>

                    <p>
                        Review community concerns, investigate
                        reported content and maintain a safe
                        environment for every student.
                    </p>

                </div>

                <button
                    type="button"
                    className="arp-refresh-button"
                    onClick={loadReports}
                    disabled={loading || resolving}
                >
                    {loading ? "Refreshing..." : "Refresh reports"}
                </button>

            </header>


            {/* SUCCESS MESSAGE */}

            {success && (

                <div className="arp-alert arp-alert-success"
                     role="status">

                    <span>{success}</span>

                    <button
                        type="button"
                        aria-label="Dismiss success message"
                        onClick={() => setSuccess("")}
                    >
                        ×
                    </button>

                </div>
            )}


            {/* ERROR MESSAGE */}

            {error && (

                <div className="arp-alert arp-alert-error"
                     role="alert">

                    <span>{error}</span>

                    <button
                        type="button"
                        aria-label="Dismiss error message"
                        onClick={() => setError("")}
                    >
                        ×
                    </button>

                </div>
            )}


            {/* STATISTICS */}

            <div className="arp-statistics">

                <article className="arp-stat-card">

                    <div className="arp-stat-icon arp-icon-purple">
                        ⚑
                    </div>

                    <span>Total reports</span>

                    <strong>
                        {loading ? "—" : totalReports}
                    </strong>

                    <small>All community submissions</small>

                </article>


                <article className="arp-stat-card">

                    <div className="arp-stat-icon arp-icon-orange">
                        ◷
                    </div>

                    <span>Pending review</span>

                    <strong className="arp-orange-text">
                        {loading ? "—" : pendingReports}
                    </strong>

                    <small>Awaiting administrator action</small>

                </article>


                <article className="arp-stat-card">

                    <div className="arp-stat-icon arp-icon-green">
                        ✓
                    </div>

                    <span>Resolved reports</span>

                    <strong className="arp-green-text">
                        {loading ? "—" : resolvedReports}
                    </strong>

                    <small>Successfully handled reports</small>

                </article>


                <article className="arp-stat-card">

                    <div className="arp-stat-icon arp-icon-blue">
                        %
                    </div>

                    <span>Resolution rate</span>

                    <strong>
                        {loading ? "—" : `${resolutionRate}%`}
                    </strong>

                    <div
                        className="arp-progress-track"
                        role="progressbar"
                        aria-label="Resolution rate"
                        aria-valuenow={resolutionRate}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div
                            className="arp-progress-fill"
                            style={{
                                width: `${resolutionRate}%`
                            }}
                        />
                    </div>

                    <small>Proportion of reports resolved</small>

                </article>

            </div>


            {/* REPORT TYPE SUMMARY */}

            <div className="arp-summary">

                <div>
                    <span className="arp-summary-dot arp-dot-purple" />
                    Publication reports
                    <strong>{publicationReports}</strong>
                </div>

                <div>
                    <span className="arp-summary-dot arp-dot-blue" />
                    Student reports
                    <strong>
                        {totalReports - publicationReports}
                    </strong>
                </div>

            </div>


            {/* REPORTS PANEL */}

            <div className="arp-panel">

                <div className="arp-panel-header">

                    <div>
                        <h2>Community reports</h2>
                        <p>
                            Investigate and manage submitted reports.
                        </p>
                    </div>

                    <span className="arp-result-count">
                        {filteredReports.length} of {totalReports} reports
                    </span>

                </div>


                {/* SEARCH AND FILTER CONTROLS */}

                <div className="arp-toolbar">

                    <div className="arp-search">

                        <span aria-hidden="true">⌕</span>

                        <input
                            type="search"
                            aria-label="Search reports"
                            placeholder="Search reports, reasons or students..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filter by report status"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="ALL">All statuses</option>
                        <option value="PENDING">Pending review</option>
                        <option value="RESOLVED">Resolved</option>
                    </select>


                    <select
                        aria-label="Filter by report type"
                        value={typeFilter}
                        onChange={(event) =>
                            setTypeFilter(event.target.value)
                        }
                    >
                        <option value="ALL">All report types</option>
                        <option value="POST">Publication reports</option>
                        <option value="STUDENT">Student reports</option>
                    </select>


                    <button
                        type="button"
                        className="arp-clear-button"
                        onClick={clearFilters}
                    >
                        Clear filters
                    </button>

                </div>


                {/* LOADING STATE */}

                {loading ? (

                    <div className="arp-loading">

                        {[1, 2, 3].map((item) => (

                            <div
                                key={item}
                                className="arp-skeleton"
                            >
                                <div />
                                <div />
                                <div />
                            </div>

                        ))}

                    </div>

                ) : error && reports.length === 0 ? (

                    <div className="arp-empty">

                        <div className="arp-empty-icon">!</div>

                        <h3>Unable to load reports</h3>

                        <p>
                            Check your connection and try again.
                        </p>

                        <button
                            type="button"
                            className="arp-primary-button"
                            onClick={loadReports}
                        >
                            Try again
                        </button>

                    </div>

                ) : filteredReports.length === 0 ? (

                    /* EMPTY STATE */

                    <div className="arp-empty">

                        <div className="arp-empty-icon">✓</div>

                        <h3>
                            {totalReports === 0
                                ? "No community reports"
                                : "No matching reports"}
                        </h3>

                        <p>
                            {totalReports === 0
                                ? "Reports submitted by students will appear here."
                                : "Try adjusting your search or filters."}
                        </p>

                        {totalReports > 0 && (

                            <button
                                type="button"
                                className="arp-secondary-button"
                                onClick={clearFilters}
                            >
                                Clear filters
                            </button>

                        )}

                    </div>

                ) : (

                    /* REPORTS LIST */

                    <div className="arp-report-list">

                        {filteredReports.map((report) => (

                            <article
                                key={report.id}
                                className="arp-report-card"
                            >

                                {/* REPORT HEADING */}

                                <div className="arp-report-top">

                                    <div className="arp-report-identity">

                                        <div
                                            className={
                                                report.postId != null
                                                    ? "arp-target-icon arp-icon-purple"
                                                    : "arp-target-icon arp-icon-blue"
                                            }
                                        >
                                            {report.postId != null
                                                ? "▤"
                                                : "♙"}
                                        </div>

                                        <div>

                                            <h3>Report #{report.id}</h3>

                                            <span>
                                                {report.postId != null
                                                    ? `Publication #${report.postId}`
                                                    : getStudentName(
                                                        report.reportedStudentId
                                                    )}
                                            </span>

                                        </div>

                                    </div>


                                    <span
                                        className={
                                            report.resolved
                                                ? "arp-status arp-status-resolved"
                                                : "arp-status arp-status-pending"
                                        }
                                    >

                                        <span className="arp-status-dot" />

                                        {report.resolved
                                            ? "Resolved"
                                            : "Pending review"}

                                    </span>

                                </div>


                                {/* REASON */}

                                <div className="arp-report-reason">

                                    <span>REPORTED CONCERN</span>

                                    <p>{report.reason}</p>

                                </div>


                                {/* REPORT METADATA */}

                                <div className="arp-report-meta">

                                    <div>
                                        <small>Submitted by</small>
                                        <strong>
                                            {getStudentName(
                                                report.reporterId
                                            )}
                                        </strong>
                                    </div>

                                    <div>
                                        <small>Report type</small>
                                        <strong>
                                            {report.postId != null
                                                ? "Publication"
                                                : "Student"}
                                        </strong>
                                    </div>

                                    <div>
                                        <small>Submitted on</small>
                                        <strong>
                                            {formatDate(report.createdAt)}
                                        </strong>
                                    </div>

                                </div>


                                {/* CARD ACTIONS */}

                                <div className="arp-report-footer">

                                    <span className="arp-footer-note">

                                        {report.resolved
                                            ? `Handled by ${getStudentName(
                                                report.resolvedBy
                                            )}`
                                            : "Requires administrator review"}

                                    </span>

                                    <div className="arp-actions">

                                        <button
                                            type="button"
                                            className="arp-secondary-button"
                                            onClick={() =>
                                                setSelectedReport(report)
                                            }
                                        >
                                            View details
                                        </button>

                                        {!report.resolved && (

                                            <button
                                                type="button"
                                                className="arp-primary-button"
                                                onClick={() =>
                                                    setReportToResolve(report)
                                                }
                                            >
                                                Resolve report
                                            </button>

                                        )}

                                    </div>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </div>


            {/* =========================================
                REPORT DETAILS MODAL
            ========================================= */}

            {selectedReport && !reportToResolve && (

                <div
                    className="arp-modal-overlay"
                    onClick={() => setSelectedReport(null)}
                >

                    <div
                        className="arp-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="arp-details-title"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <div className="arp-modal-header">

                            <div>

                                <span className="arp-eyebrow">
                                    REPORT INVESTIGATION
                                </span>

                                <h2 id="arp-details-title">
                                    Report #{selectedReport.id}
                                </h2>

                            </div>

                            <button
                                type="button"
                                className="arp-close-button"
                                aria-label="Close report details"
                                onClick={() => setSelectedReport(null)}
                            >
                                ×
                            </button>

                        </div>


                        <div className="arp-modal-body">

                            <div className="arp-detail-grid">

                                <div>
                                    <small>Status</small>

                                    <strong>
                                        {selectedReport.resolved
                                            ? "Resolved"
                                            : "Pending review"}
                                    </strong>
                                </div>

                                <div>
                                    <small>Report type</small>

                                    <strong>
                                        {selectedReport.postId != null
                                            ? "Publication"
                                            : "Student"}
                                    </strong>
                                </div>

                                <div>
                                    <small>Submitted by</small>

                                    <strong>
                                        {getStudentName(
                                            selectedReport.reporterId
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <small>Reporter ID</small>
                                    <strong>
                                        #{selectedReport.reporterId}
                                    </strong>
                                </div>

                                <div>
                                    <small>Reported target</small>

                                    <strong>
                                        {selectedReport.postId != null
                                            ? `Publication #${selectedReport.postId}`
                                            : getStudentName(
                                                selectedReport.reportedStudentId
                                            )}
                                    </strong>
                                </div>

                                <div>
                                    <small>Submission date</small>

                                    <strong>
                                        {formatDate(
                                            selectedReport.createdAt
                                        )}
                                    </strong>
                                </div>

                            </div>


                            <div className="arp-detail-section">

                                <h3>Reason for reporting</h3>

                                <p>{selectedReport.reason}</p>

                            </div>


                            {selectedReport.postId != null && (

                                <div className="arp-detail-section">

                                    <h3>Original publication</h3>

                                    <p className="arp-snapshot-note">
                                        Content preserved at the time
                                        this report was submitted.
                                    </p>

                                    <div className="arp-snapshot">

                                        {selectedReport.contentSnapshot ||
                                            "No content snapshot available."}

                                    </div>

                                </div>

                            )}


                            {selectedReport.resolved && (

                                <div className="arp-resolution-info">

                                    <strong>Report resolved</strong>

                                    <p>
                                        Handled by{" "}
                                        {getStudentName(
                                            selectedReport.resolvedBy
                                        )}
                                    </p>

                                </div>

                            )}

                        </div>


                        <div className="arp-modal-footer">

                            <button
                                type="button"
                                className="arp-secondary-button"
                                onClick={() => setSelectedReport(null)}
                            >
                                Close
                            </button>

                            {!selectedReport.resolved && (

                                <button
                                    type="button"
                                    className="arp-primary-button"
                                    onClick={() =>
                                        setReportToResolve(selectedReport)
                                    }
                                >
                                    Resolve report
                                </button>

                            )}

                        </div>

                    </div>

                </div>

            )}


            {/* =========================================
                RESOLUTION CONFIRMATION MODAL
            ========================================= */}

            {reportToResolve && (

                <div
                    className="arp-modal-overlay"
                    onClick={() => {
                        if (!resolving) {
                            setReportToResolve(null);
                        }
                    }}
                >

                    <div
                        className="arp-modal arp-confirm-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="arp-confirm-title"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <div className="arp-confirm-content">

                            <div className="arp-confirm-icon">
                                ✓
                            </div>

                            <h2 id="arp-confirm-title">
                                Resolve this report?
                            </h2>

                            <p>
                                You are about to mark report
                                #{reportToResolve.id} as reviewed
                                and handled.
                            </p>

                            <div className="arp-confirm-summary">

                                <small>Reported concern</small>

                                <strong>{reportToResolve.reason}</strong>

                            </div>

                            <div className="arp-confirm-notice">

                                Resolving a report does not automatically
                                delete a publication or suspend a student.
                                Those moderation actions must be performed
                                separately when necessary.

                            </div>

                            {error && (

                                <div
                                    className="arp-alert arp-alert-error"
                                    role="alert"
                                >
                                    {error}
                                </div>

                            )}

                        </div>


                        <div className="arp-modal-footer">

                            <button
                                type="button"
                                className="arp-secondary-button"
                                disabled={resolving}
                                onClick={() =>
                                    setReportToResolve(null)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="arp-primary-button"
                                disabled={resolving}
                                onClick={handleResolveReport}
                            >
                                {resolving
                                    ? "Resolving..."
                                    : "Confirm resolution"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </section>

    );
}
