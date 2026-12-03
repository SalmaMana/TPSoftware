
import { useState, useEffect } from "react";
import "./AdminDashboard.css";

// Administration components.
import AdminOverview from "./components/admin/AdminOverview";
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

    // Sidebar navigation.
    const menuItems = [
        { id: "overview", label: "Overview" },
        { id: "students", label: "Students" },
        { id: "posts", label: "Skill Posts" },
        { id: "reports", label: "Reports" },
        { id: "campus", label: "Campus Info" }
    ];


    // =================================================
    // 2. NAVIGATION
    // =================================================

    // This function is shared by the sidebar and
    // the quick navigation buttons in AdminOverview.

    function navigateToSection(section) {

        setActiveSection(section);

        // Return to the top when switching sections.
        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

    }


    // =================================================
    // 3. STUDENT MANAGEMENT
    // =================================================

    // Retrieve registered student accounts.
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

            // Retrieve the updated student accounts.
            await loadStudents();

        } catch (error) {

            setActionError(
                error.message ||
                "Unable to update student status."
            );

        }

    }


    // =================================================
    // 4. DASHBOARD INTERFACE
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
                            navigateToSection(item.id)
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
                    5. OVERVIEW DASHBOARD
                ================================= */}

                {/* The Overview retrieves real statistics
                    from the existing backend services.

                    The onNavigate callback allows the
                    Overview cards and quick actions to
                    open other administration sections. */}

                {activeSection === "overview" && (

                    <AdminOverview
                        token={token}
                        onNavigate={navigateToSection}
                    />

                )}


                {/* =================================
                    6. STUDENTS MANAGEMENT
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

                                                    {/* Administrator accounts
                                                        are protected. */}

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
                    7. SKILL POSTS MANAGEMENT
                ================================= */}

                {activeSection === "posts" && (

                    <AdminSkillPosts token={token} />

                )}


                {/* =================================
                    8. REPORTS MANAGEMENT
                ================================= */}

                {activeSection === "reports" && (

                    <AdminReports token={token} />

                )}


                {/* =================================
                    9. CAMPUS INFORMATION MANAGEMENT
                ================================= */}

                {activeSection === "campus" && (

                    <AdminCampusInfo token={token} />

                )}

            </main>

        </div>

    );

}

export default AdminDashboard;
