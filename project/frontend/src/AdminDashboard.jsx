
import { useState, useEffect } from "react";
import "./AdminDashboard.css";

// Administration components.
import AdminSkillPosts from "./components/admin/AdminSkillPosts";
import AdminReports from "./components/admin/AdminReports";
import AdminCampusInfo from "./components/admin/AdminCampusInfo";

// Student management services.
import {
    getAdminStudents,
    suspendStudent,
    activateStudent
} from "./services/adminService";

function AdminDashboard({ token, onLogout }) {

    // =================================================
    // 1. DASHBOARD STATE
    // =================================================

    const [activeSection, setActiveSection] = useState("overview");

    const [students, setStudents] = useState([]);
    const [isLoadingStudents, setIsLoadingStudents] = useState(false);
    const [studentError, setStudentError] = useState("");
    const [actionError, setActionError] = useState("");

    // Sidebar navigation items.
    const menuItems = [
        { id: "overview", label: "Overview" },
        { id: "students", label: "Students" },
        { id: "posts", label: "Skill Posts" },
        { id: "reports", label: "Reports" },
        { id: "campus", label: "Campus Info" }
    ];


    // =================================================
    // 2. STUDENT MANAGEMENT
    // =================================================

    // Retrieve all registered students.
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


    // Load students when the Students section is opened
    // or when the authentication token changes.
    useEffect(() => {

        if (activeSection === "students") {
            loadStudents();
        }

    }, [activeSection, token]);


    // Suspend or reactivate a student account.
    async function handleStudentStatus(student) {

        setActionError("");

        try {

            if (student.suspended) {

                await activateStudent(
                    token,
                    student.userId
                );

            } else {

                await suspendStudent(
                    token,
                    student.userId
                );

            }

            // Reload students from the database
            // after a successful operation.
            await loadStudents();

        } catch (error) {

            setActionError(
                error.message ||
                "Unable to update student status."
            );

        }
    }


    // =================================================
    // 3. DASHBOARD USER INTERFACE
    // =================================================

    return (

        <div className="admin-container">

            {/* =====================================
                SIDEBAR NAVIGATION
            ===================================== */}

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
                        onClick={() =>
                            setActiveSection(item.id)
                        }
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


            {/* =====================================
                MAIN CONTENT
            ===================================== */}

            <main className="admin-main">

                <header className="admin-header">

                    <h1>Admin Dashboard</h1>

                    <p>
                        Manage and monitor CompusConnect.
                    </p>

                </header>


                {/* =================================
                    4. OVERVIEW SECTION
                ================================= */}

                {activeSection === "overview" && (

                    <section>

                        <h2>Overview</h2>

                        <div className="admin-cards">

                            <div className="admin-card">

                                <h3>Students</h3>

                                <p>
                                    Manage student accounts.
                                </p>

                            </div>

                            <div className="admin-card">

                                <h3>Skill Posts</h3>

                                <p>
                                    Review student skill posts.
                                </p>

                            </div>

                            <div className="admin-card">

                                <h3>Reports</h3>

                                <p>
                                    Handle reported content.
                                </p>

                            </div>

                            <div className="admin-card">

                                <h3>Campus Information</h3>

                                <p>
                                    Manage campus resources.
                                </p>

                            </div>

                        </div>

                    </section>

                )}


                {/* =================================
                    5. STUDENTS MANAGEMENT
                ================================= */}

                {activeSection === "students" && (

                    <section className="admin-section">

                        <h2>Students Management</h2>

                        <p>
                            View student accounts and
                            manage their status.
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

                            <p>
                                Loading student accounts...
                            </p>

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

                                                    {/* Administrator
                                                        accounts cannot
                                                        be suspended. */}

                                                    {student.administrator ? (

                                                        <span>
                                                            Protected admin account
                                                        </span>

                                                    ) : (

                                                        <button
                                                            onClick={() =>
                                                                handleStudentStatus(
                                                                    student
                                                                )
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


                                        {/* Empty state */}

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


                {/* =================================
                    6. SKILL POSTS MANAGEMENT
                ================================= */}

                {/* This component manages all student
                    skill publications, including:

                    - Publication retrieval
                    - Dynamic statistics
                    - Search and filtering
                    - Publication details
                    - Deletion confirmation
                    - Publication removal
                */}

                {activeSection === "posts" && (

                    <AdminSkillPosts token={token} />

                )}


                {/* =================================
                    7. REPORTS MANAGEMENT
                ================================= */}

                {/* This component manages community
                    reports, including:

                    - Report retrieval
                    - Pending and resolved statistics
                    - Search and filtering
                    - Student name retrieval
                    - Original publication snapshots
                    - Report investigation
                    - Report resolution
                */}

                {activeSection === "reports" && (

                    <AdminReports token={token} />

                )}


                {/* =================================
                    8. CAMPUS INFORMATION MANAGEMENT
                ================================= */}

                {/* This component manages all campus
                    facilities, services and resources.

                    Its responsibilities include:

                    - Retrieving campus resources
                    - Dynamic resource statistics
                    - Category overview
                    - Search and category filtering
                    - Resource details
                    - Creating new resources
                    - Editing existing resources
                    - Validating form information
                    - Deletion confirmation
                    - Permanently deleting resources

                    The administrator's JWT token is
                    passed to authenticate API requests.

                    Both students and administrators
                    access the same campus database.
                */}

                {activeSection === "campus" && (

                    <AdminCampusInfo token={token} />

                )}

            </main>

        </div>

    );

}

export default AdminDashboard;
