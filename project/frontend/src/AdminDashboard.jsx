
import { useState, useEffect } from "react";
import "./AdminDashboard.css";

// Skill Posts management component.
import AdminSkillPosts from "./components/admin/AdminSkillPosts";

// Reports management component.
import AdminReports from "./components/admin/AdminReports";

// Existing student management services.
import {
    getAdminStudents,
    suspendStudent,
    activateStudent
} from "./services/adminService";

function AdminDashboard({ token, onLogout }) {

    // ==============================
    // DASHBOARD STATE
    // ==============================

    const [activeSection, setActiveSection] = useState("overview");

    const [students, setStudents] = useState([]);
    const [isLoadingStudents, setIsLoadingStudents] = useState(false);
    const [studentError, setStudentError] = useState("");
    const [actionError, setActionError] = useState("");

    // Sidebar navigation.
    const menuItems = [
        { id: "overview", label: "Overview" },
        { id: "students", label: "Students" },
        { id: "posts", label: "Skill Posts" },
        { id: "reports", label: "Reports" },
        { id: "campus", label: "Campus Info" }
    ];

    // ==============================
    // STUDENT MANAGEMENT
    // ==============================

    // Retrieve students from the backend.
    async function loadStudents() {
        setIsLoadingStudents(true);
        setStudentError("");

        try {
            const data = await getAdminStudents(token);
            setStudents(data || []);

        } catch (error) {
            setStudentError(
                error.message || "Unable to load students."
            );

        } finally {
            setIsLoadingStudents(false);
        }
    }

    // Load students when the Students section opens.
    useEffect(() => {
        if (activeSection === "students") {
            loadStudents();
        }
    }, [activeSection, token]);

    // Suspend or reactivate a student.
    async function handleStudentStatus(student) {
        setActionError("");

        try {

            if (student.suspended) {
                await activateStudent(token, student.userId);
            } else {
                await suspendStudent(token, student.userId);
            }

            // Refresh the list after the operation.
            await loadStudents();

        } catch (error) {
            setActionError(
                error.message || "Unable to update student status."
            );
        }
    }

    // ==============================
    // DASHBOARD USER INTERFACE
    // ==============================

    return (
        <div className="admin-container">

            {/* ================= SIDEBAR ================= */}

            <aside className="admin-sidebar">

                <h2 className="admin-logo">
                    CompusConnect
                </h2>

                <p className="admin-label">
                    ADMIN PANEL
                </p>

                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        className={`admin-nav-button ${
                            activeSection === item.id
                                ? "active"
                                : ""
                        }`}
                        onClick={() => setActiveSection(item.id)}
                    >
                        {item.label}
                    </button>
                ))}

                <button
                    className="admin-nav-button"
                    onClick={onLogout}
                >
                    Log Out
                </button>

            </aside>

            {/* ================= MAIN CONTENT ================= */}

            <main className="admin-main">

                <header className="admin-header">
                    <h1>Admin Dashboard</h1>
                    <p>Manage and monitor CompusConnect.</p>
                </header>

                {/* ================= OVERVIEW ================= */}

                {activeSection === "overview" && (
                    <section>

                        <h2>Overview</h2>

                        <div className="admin-cards">

                            <div className="admin-card">
                                <h3>Students</h3>
                                <p>Manage student accounts.</p>
                            </div>

                            <div className="admin-card">
                                <h3>Skill Posts</h3>
                                <p>Review student skill posts.</p>
                            </div>

                            <div className="admin-card">
                                <h3>Reports</h3>
                                <p>Handle reported content.</p>
                            </div>

                            <div className="admin-card">
                                <h3>Campus Information</h3>
                                <p>Manage campus resources.</p>
                            </div>

                        </div>

                    </section>
                )}

                {/* ================= STUDENTS ================= */}

                {activeSection === "students" && (
                    <section className="admin-section">

                        <h2>Students Management</h2>

                        <p>
                            View student accounts and manage their status.
                        </p>

                        <button
                            onClick={loadStudents}
                            disabled={isLoadingStudents}
                        >
                            {isLoadingStudents
                                ? "Loading..."
                                : "Refresh Students"}
                        </button>

                        {/* Loading errors */}

                        {studentError && (
                            <p
                                role="alert"
                                className="admin-error"
                            >
                                {studentError}
                            </p>
                        )}

                        {/* Action errors */}

                        {actionError && (
                            <p
                                role="alert"
                                className="admin-error"
                            >
                                {actionError}
                            </p>
                        )}

                        {isLoadingStudents ? (

                            <p>Loading student accounts...</p>

                        ) : (

                            <div className="admin-table-container">

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Full Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {students.map((student) => (

                                            <tr key={student.userId}>

                                                <td>
                                                    {student.userId}
                                                </td>

                                                <td>
                                                    {student.fullName}
                                                </td>

                                                <td>
                                                    {student.email}
                                                </td>

                                                <td>
                                                    {student.administrator
                                                        ? "Administrator"
                                                        : "Student"}
                                                </td>

                                                <td>
                                                    {student.suspended
                                                        ? "Suspended"
                                                        : "Active"}
                                                </td>

                                                <td>

                                                    {student.administrator ? (

                                                        <span>
                                                            Protected admin account
                                                        </span>

                                                    ) : (

                                                        <button
                                                            onClick={() =>
                                                                handleStudentStatus(student)
                                                            }
                                                        >
                                                            {student.suspended
                                                                ? "Reactivate"
                                                                : "Suspend"}
                                                        </button>

                                                    )}

                                                </td>

                                            </tr>

                                        ))}

                                        {students.length === 0 &&
                                            !studentError && (

                                                <tr>
                                                    <td colSpan="6">
                                                        No students found.
                                                    </td>
                                                </tr>

                                            )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </section>
                )}

                {/* ================= SKILL POSTS ================= */}

                {/* Display the Skill Posts management component.
                    Pass the administrator's JWT token so
                    authenticated API requests can be made. */}

                {activeSection === "posts" && (
                    <AdminSkillPosts token={token} />
                )}

                {/* ================= REPORTS ================= */}

                {/* Display the Reports management component.

                    The component handles:
                    - Retrieving community reports
                    - Dynamic report statistics
                    - Search and filtering
                    - Report details
                    - Original publication snapshots
                    - Report resolution
                    - Loading, error and empty states

                    The JWT token is passed to authenticate
                    administrator requests to the backend.
                */}

                {activeSection === "reports" && (
                    <AdminReports token={token} />
                )}

                {/* ================= CAMPUS INFORMATION ================= */}

                {activeSection === "campus" && (
                    <section className="admin-section">

                        <h2>Campus Information</h2>

                        <p>
                            Campus resource management will appear here.
                        </p>

                    </section>
                )}

            </main>

        </div>
    );
}

export default AdminDashboard;
