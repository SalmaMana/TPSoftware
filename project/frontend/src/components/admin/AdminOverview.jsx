
import { useState, useEffect, useCallback } from "react";

import {
    getAdminStudents,
    getAdminPosts,
    getAdminReports,
    getAdminCampusInfo,
} from "../../services/adminService";

import "./AdminOverview.css";

// Campus resource categories.
const CATEGORIES = [
    { value: "STUDY_SPACES", label: "Study spaces" },
    { value: "FOOD", label: "Food" },
    { value: "TRANSPORT", label: "Transport" },
    { value: "ADMINISTRATION", label: "Administration" },
    { value: "SPORT", label: "Sport" },
    { value: "HEALTH", label: "Health" },
    { value: "EVENTS", label: "Events" },
    { value: "OTHER", label: "Other" },
];

// Calculate percentages safely.
function percentage(value, total) {
    return total > 0
        ? Math.round((value / total) * 100)
        : 0;
}

// Format backend dates.
function formatDate(value) {
    if (!value) return "Unknown date";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

// Reusable statistics card.
function StatCard({
    label,
    value,
    description,
    icon,
    theme,
    onClick,
}) {
    return (
        <button
            type="button"
            className="aov-stat-card"
            onClick={onClick}
        >
            <div className="aov-stat-top">
                <span className={`aov-stat-icon aov-${theme}`}>
                    {icon}
                </span>

                <span className="aov-arrow">↗</span>
            </div>

            <span className="aov-stat-label">
                {label}
            </span>

            <strong>{value}</strong>

            <small>{description}</small>
        </button>
    );
}

// Reusable progress bar.
function ProgressBar({ label, value, total, theme }) {
    return (
        <div className="aov-progress-item">

            <div className="aov-progress-label">
                <span>{label}</span>
                <strong>{value}</strong>
            </div>

            <div className="aov-progress-track">
                <div
                    className={`aov-progress-fill aov-fill-${theme}`}
                    style={{
                        width: `${percentage(value, total)}%`,
                    }}
                />
            </div>

        </div>
    );
}

// Reusable quick navigation button.
function QuickAction({
    icon,
    title,
    description,
    onClick,
}) {
    return (
        <button
            type="button"
            className="aov-quick-action"
            onClick={onClick}
        >
            <span className="aov-action-icon">
                {icon}
            </span>

            <div>
                <strong>{title}</strong>
                <small>{description}</small>
            </div>

            <span className="aov-action-arrow">
                →
            </span>
        </button>
    );
}


// =====================================================
// MAIN OVERVIEW COMPONENT
// =====================================================

export default function AdminOverview({
    token,
    onNavigate,
}) {

    const [data, setData] = useState({
        students: null,
        posts: null,
        reports: null,
        campus: null,
    });

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState([]);
    const [lastUpdated, setLastUpdated] = useState(null);

    // Retrieve all datasets in parallel.
    //
    // Promise.allSettled ensures that a failure in one
    // endpoint does not prevent the other datasets
    // from being displayed.

    const loadOverview = useCallback(async (signal) => {

        setLoading(true);
        setErrors([]);

        const requests = [
            {
                key: "students",
                label: "Student accounts",
                request: () => getAdminStudents(token),
            },
            {
                key: "posts",
                label: "Skill publications",
                request: () => getAdminPosts(token),
            },
            {
                key: "reports",
                label: "Community reports",
                request: () => getAdminReports(token),
            },
            {
                key: "campus",
                label: "Campus resources",
                request: () => getAdminCampusInfo(token),
            },
        ];

        const results = await Promise.allSettled(
            requests.map((item) =>
                Promise.resolve().then(item.request)
            )
        );

        // Ignore results if the component was closed.
        if (signal?.aborted) return;

        const nextData = {
            students: null,
            posts: null,
            reports: null,
            campus: null,
        };

        const nextErrors = [];

        results.forEach((result, index) => {

            const request = requests[index];

            if (
                result.status === "fulfilled" &&
                Array.isArray(result.value)
            ) {
                nextData[request.key] = result.value;

            } else {

                nextErrors.push(request.label);

            }
        });

        setData(nextData);
        setErrors(nextErrors);

        setLastUpdated(
            nextErrors.length < requests.length
                ? new Date()
                : null
        );

        setLoading(false);

    }, [token]);


    // Automatically retrieve data when Overview opens.
    useEffect(() => {

        const controller = new AbortController();

        loadOverview(controller.signal);

        return () => controller.abort();

    }, [loadOverview]);


    // =================================================
    // CALCULATE STUDENT STATISTICS
    // =================================================

    const students = data.students ?? [];
    const posts = data.posts ?? [];
    const reports = data.reports ?? [];
    const campus = data.campus ?? [];

    // Administrators are excluded from student totals.
    const studentAccounts = students.filter(
        (student) => !student.administrator
    );

    const totalStudents = studentAccounts.length;

    const administrators = students.filter(
        (student) => student.administrator
    ).length;

    const suspendedStudents = studentAccounts.filter(
        (student) => student.suspended
    ).length;

    const activeStudents =
        totalStudents - suspendedStudents;

    const activePercentage = percentage(
        activeStudents,
        totalStudents
    );


    // =================================================
    // SKILL EXCHANGE STATISTICS
    // =================================================

    const totalPosts = posts.length;

    const havePosts = posts.filter(
        (post) => post.postType === "HAVE"
    ).length;

    const needPosts = posts.filter(
        (post) => post.postType === "NEED"
    ).length;


    // =================================================
    // MODERATION STATISTICS
    // =================================================

    const totalReports = reports.length;

    const resolvedReports = reports.filter(
        (report) => report.resolved
    ).length;

    const pendingReports =
        totalReports - resolvedReports;

    const resolutionRate = percentage(
        resolvedReports,
        totalReports
    );

    const recentReports = [...reports]
        .sort((a, b) => {

            const dateA =
                new Date(a.createdAt).getTime() || 0;

            const dateB =
                new Date(b.createdAt).getTime() || 0;

            return dateB - dateA;

        })
        .slice(0, 5);


    // =================================================
    // CAMPUS RESOURCE STATISTICS
    // =================================================

    const totalResources = campus.length;

    const categoryDistribution = CATEGORIES.map(
        (category) => ({
            ...category,

            count: campus.filter(
                (resource) =>
                    resource.category === category.value
            ).length,
        })
    );

    const activeCategories = categoryDistribution.filter(
        (category) => category.count > 0
    ).length;

    const largestCategory = Math.max(
        1,
        ...categoryDistribution.map(
            (category) => category.count
        )
    );


    // Display unavailable statistics as a dash rather
    // than incorrectly presenting failed requests as zero.

    function displayValue(key, value) {
        return loading || data[key] === null
            ? "—"
            : value;
    }


    // Student distribution chart.
    const studentChartBackground =
        totalStudents === 0
            ? "#e5e7eb"
            : `conic-gradient(
                #6366f1 0% ${activePercentage}%,
                #f59e0b ${activePercentage}% 100%
            )`;


    // =================================================
    // USER INTERFACE
    // =================================================

    return (

        <section className="aov-page">

            {/* PAGE HEADER */}

            <header className="aov-header">

                <div>

                    <span className="aov-eyebrow">
                        COMPUSCONNECT / ADMINISTRATION
                    </span>

                    <h1>Platform Overview</h1>

                    <p>
                        Monitor activity and manage your campus community.
                    </p>

                </div>

                <div className="aov-refresh-area">

                    <button
                        type="button"
                        className="aov-refresh-button"
                        onClick={() => loadOverview()}
                        disabled={loading}
                    >
                        {loading
                            ? "Refreshing..."
                            : "↻ Refresh dashboard"}
                    </button>

                    {lastUpdated && (
                        <small>
                            Last updated:{" "}
                            {lastUpdated.toLocaleTimeString()}
                        </small>
                    )}

                </div>

            </header>


            {/* WELCOME BANNER */}

            <div className="aov-welcome">

                <div className="aov-welcome-content">

                    <span>COMPUSCONNECT MANAGEMENT</span>

                    <h2>Welcome back, Administrator.</h2>

                    <p>
                        Your campus community at a glance.
                        Monitor activity, manage resources and
                        maintain a safe student environment.
                    </p>

                    <button
                        type="button"
                        onClick={() => onNavigate("reports")}
                        className="aov-welcome-button"
                    >
                        Review community reports →
                    </button>

                </div>

                <div
                    className="aov-welcome-decoration"
                    aria-hidden="true"
                >
                    <div />
                    <div />
                    <div />
                </div>

            </div>


            {/* PARTIAL API FAILURE MESSAGE */}

            {errors.length > 0 && (

                <div className="aov-error" role="alert">

                    <strong>
                        Some information could not be loaded.
                    </strong>

                    <p>
                        Unavailable: {errors.join(", ")}.
                        Refresh the dashboard to try again.
                    </p>

                </div>

            )}


            {/* MAIN STATISTICS */}

            <div className="aov-statistics">

                <StatCard
                    label="Registered students"
                    value={displayValue(
                        "students",
                        totalStudents
                    )}
                    description="Student accounts"
                    icon="♙"
                    theme="purple"
                    onClick={() => onNavigate("students")}
                />

                <StatCard
                    label="Skill publications"
                    value={displayValue(
                        "posts",
                        totalPosts
                    )}
                    description="Exchange opportunities"
                    icon="▤"
                    theme="blue"
                    onClick={() => onNavigate("posts")}
                />

                <StatCard
                    label="Pending reports"
                    value={displayValue(
                        "reports",
                        pendingReports
                    )}
                    description="Awaiting moderation"
                    icon="⚑"
                    theme="orange"
                    onClick={() => onNavigate("reports")}
                />

                <StatCard
                    label="Campus resources"
                    value={displayValue(
                        "campus",
                        totalResources
                    )}
                    description="Facilities and services"
                    icon="▦"
                    theme="green"
                    onClick={() => onNavigate("campus")}
                />

            </div>


            {/* STUDENT AND SKILL EXCHANGE ANALYTICS */}

            <div className="aov-analytics-grid">

                <article className="aov-panel">

                    <div className="aov-panel-header">

                        <div>
                            <h2>Student accounts</h2>
                            <p>Account status distribution</p>
                        </div>

                        <button
                            className="aov-text-button"
                            onClick={() =>
                                onNavigate("students")
                            }
                        >
                            View students →
                        </button>

                    </div>

                    {loading ? (

                        <p className="aov-empty">
                            Loading student statistics...
                        </p>

                    ) : data.students === null ? (

                        <p className="aov-empty">
                            Student statistics unavailable.
                        </p>

                    ) : (

                        <>

                            <div className="aov-donut-area">

                                <div
                                    className="aov-donut"
                                    style={{
                                        background:
                                            studentChartBackground,
                                    }}
                                    role="img"
                                    aria-label={`${activeStudents} active and ${suspendedStudents} suspended students`}
                                >

                                    <div className="aov-donut-center">
                                        <strong>
                                            {totalStudents}
                                        </strong>
                                        <span>Students</span>
                                    </div>

                                </div>

                            </div>

                            <div className="aov-chart-legend">

                                <div>
                                    <span className="aov-dot aov-dot-purple" />
                                    <span>Active students</span>
                                    <strong>{activeStudents}</strong>
                                </div>

                                <div>
                                    <span className="aov-dot aov-dot-orange" />
                                    <span>Suspended students</span>
                                    <strong>{suspendedStudents}</strong>
                                </div>

                            </div>

                            <div className="aov-panel-note">
                                {administrators} administrator
                                {administrators !== 1 ? "s" : ""}
                                {" "}excluded from student statistics.
                            </div>

                        </>

                    )}

                </article>


                <article className="aov-panel">

                    <div className="aov-panel-header">

                        <div>
                            <h2>Skill exchange</h2>
                            <p>Distribution of publications</p>
                        </div>

                        <button
                            className="aov-text-button"
                            onClick={() => onNavigate("posts")}
                        >
                            View posts →
                        </button>

                    </div>

                    {loading ? (

                        <p className="aov-empty">
                            Loading publication statistics...
                        </p>

                    ) : data.posts === null ? (

                        <p className="aov-empty">
                            Publication statistics unavailable.
                        </p>

                    ) : (

                        <>

                            <div className="aov-large-metric">
                                <strong>{totalPosts}</strong>
                                <span>Total publications</span>
                            </div>

                            <div className="aov-progress-list">

                                <ProgressBar
                                    label="HAVE — Skills offered"
                                    value={havePosts}
                                    total={totalPosts}
                                    theme="purple"
                                />

                                <ProgressBar
                                    label="NEED — Skills requested"
                                    value={needPosts}
                                    total={totalPosts}
                                    theme="blue"
                                />

                            </div>

                            <div className="aov-mini-grid">

                                <div>
                                    <small>Skills offered</small>
                                    <strong>
                                        {percentage(
                                            havePosts,
                                            totalPosts
                                        )}%
                                    </strong>
                                </div>

                                <div>
                                    <small>Skills requested</small>
                                    <strong>
                                        {percentage(
                                            needPosts,
                                            totalPosts
                                        )}%
                                    </strong>
                                </div>

                            </div>

                        </>

                    )}

                </article>

            </div>


            {/* MODERATION AND CAMPUS ANALYTICS */}

            <div className="aov-analytics-grid">

                <article className="aov-panel">

                    <div className="aov-panel-header">

                        <div>
                            <h2>Moderation performance</h2>
                            <p>Community report resolution</p>
                        </div>

                        <button
                            className="aov-text-button"
                            onClick={() => onNavigate("reports")}
                        >
                            View reports →
                        </button>

                    </div>

                    {loading ? (

                        <p className="aov-empty">
                            Loading moderation statistics...
                        </p>

                    ) : data.reports === null ? (

                        <p className="aov-empty">
                            Moderation statistics unavailable.
                        </p>

                    ) : (

                        <>

                            <div className="aov-large-metric aov-resolution">
                                <strong>
                                    {totalReports > 0
                                        ? `${resolutionRate}%`
                                        : "—"}
                                </strong>
                                <span>Resolution rate</span>
                            </div>

                            <ProgressBar
                                label="Resolved reports"
                                value={resolvedReports}
                                total={totalReports}
                                theme="green"
                            />

                            <ProgressBar
                                label="Pending reports"
                                value={pendingReports}
                                total={totalReports}
                                theme="orange"
                            />

                            <div className="aov-mini-grid">

                                <div>
                                    <small>Total reports</small>
                                    <strong>{totalReports}</strong>
                                </div>

                                <div>
                                    <small>Awaiting review</small>
                                    <strong>{pendingReports}</strong>
                                </div>

                            </div>

                            <div className="aov-panel-note">

                                {totalReports === 0
                                    ? "No community reports have been submitted."
                                    : pendingReports === 0
                                        ? "All submitted reports have been resolved."
                                        : `${pendingReports} report(s) require administrator attention.`}

                            </div>

                        </>

                    )}

                </article>


                <article className="aov-panel">

                    <div className="aov-panel-header">

                        <div>
                            <h2>Campus resources</h2>
                            <p>Distribution across categories</p>
                        </div>

                        <button
                            className="aov-text-button"
                            onClick={() => onNavigate("campus")}
                        >
                            View resources →
                        </button>

                    </div>

                    {loading ? (

                        <p className="aov-empty">
                            Loading campus statistics...
                        </p>

                    ) : data.campus === null ? (

                        <p className="aov-empty">
                            Campus statistics unavailable.
                        </p>

                    ) : (

                        <>

                            <div className="aov-category-distribution">

                                {categoryDistribution.map(
                                    (category) => (

                                        <div
                                            className="aov-category-row"
                                            key={category.value}
                                        >

                                            <span>
                                                {category.label}
                                            </span>

                                            <div className="aov-category-track">

                                                <div
                                                    style={{
                                                        width: `${
                                                            percentage(
                                                                category.count,
                                                                largestCategory
                                                            )
                                                        }%`,
                                                    }}
                                                />

                                            </div>

                                            <strong>
                                                {category.count}
                                            </strong>

                                        </div>

                                    )
                                )}

                            </div>

                            <div className="aov-panel-note">
                                {activeCategories} of{" "}
                                {CATEGORIES.length} categories
                                contain campus resources.
                            </div>

                        </>

                    )}

                </article>

            </div>


            {/* RECENT COMMUNITY REPORTS */}

            <article className="aov-panel aov-recent-panel">

                <div className="aov-panel-header">

                    <div>
                        <h2>Recent reports</h2>
                        <p>Latest submitted community concerns</p>
                    </div>

                    <button
                        className="aov-text-button"
                        onClick={() => onNavigate("reports")}
                    >
                        View all reports →
                    </button>

                </div>

                {loading ? (

                    <p className="aov-empty">
                        Loading recent reports...
                    </p>

                ) : data.reports === null ? (

                    <p className="aov-empty">
                        Recent reports unavailable.
                    </p>

                ) : recentReports.length === 0 ? (

                    <div className="aov-empty">
                        No reports have been submitted yet.
                    </div>

                ) : (

                    <div className="aov-reports-list">

                        {recentReports.map((report) => (

                            <div
                                key={report.id}
                                className="aov-report-row"
                            >

                                <span className="aov-report-icon">
                                    ⚑
                                </span>

                                <div className="aov-report-content">

                                    <strong>
                                        {report.reason}
                                    </strong>

                                    <small>
                                        Report #{report.id}
                                        {" · "}
                                        {report.postId != null
                                            ? "Publication report"
                                            : "Student report"}
                                        {" · "}
                                        {formatDate(
                                            report.createdAt
                                        )}
                                    </small>

                                </div>

                                <span
                                    className={
                                        `aov-report-status ${
                                            report.resolved
                                                ? "aov-status-resolved"
                                                : "aov-status-pending"
                                        }`
                                    }
                                >
                                    {report.resolved
                                        ? "Resolved"
                                        : "Pending"}
                                </span>

                            </div>

                        ))}

                    </div>

                )}

            </article>


            {/* QUICK ADMINISTRATION ACTIONS */}

            <section className="aov-quick-section">

                <div className="aov-section-heading">

                    <h2>Quick actions</h2>

                    <p>
                        Access the main administration tools.
                    </p>

                </div>

                <div className="aov-quick-grid">

                    <QuickAction
                        icon="♙"
                        title="Manage students"
                        description="View and manage accounts"
                        onClick={() => onNavigate("students")}
                    />

                    <QuickAction
                        icon="▤"
                        title="Moderate posts"
                        description="Manage skill publications"
                        onClick={() => onNavigate("posts")}
                    />

                    <QuickAction
                        icon="⚑"
                        title="Review reports"
                        description="Investigate community concerns"
                        onClick={() => onNavigate("reports")}
                    />

                    <QuickAction
                        icon="▦"
                        title="Manage resources"
                        description="Maintain campus information"
                        onClick={() => onNavigate("campus")}
                    />

                </div>

            </section>


            <footer className="aov-footer">

                <span>CompusConnect Administration</span>

                <span>
                    Statistics retrieved from platform services
                </span>

            </footer>

        </section>

    );

}
