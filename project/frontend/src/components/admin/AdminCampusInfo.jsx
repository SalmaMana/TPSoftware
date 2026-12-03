
import { useEffect, useState } from "react";

import {
    getAdminCampusInfo,
    createAdminCampusInfo,
    updateAdminCampusInfo,
    deleteAdminCampusInfo,
} from "../../services/adminService";

import "./AdminCampusInfo.css";


// =====================================================
// 1. CAMPUS RESOURCE CATEGORIES
// =====================================================

// These values must match the CampusInfoCategory
// enum defined in our Spring Boot backend.
//
// Each category also has a readable label, an icon
// and a visual theme used in the interface.

const CATEGORIES = [
    {
        value: "STUDY_SPACES",
        label: "Study spaces",
        icon: "📚",
        theme: "purple",
    },
    {
        value: "FOOD",
        label: "Food",
        icon: "🍴",
        theme: "orange",
    },
    {
        value: "TRANSPORT",
        label: "Transport",
        icon: "🚌",
        theme: "blue",
    },
    {
        value: "ADMINISTRATION",
        label: "Administration",
        icon: "🏛",
        theme: "slate",
    },
    {
        value: "SPORT",
        label: "Sport",
        icon: "🏆",
        theme: "green",
    },
    {
        value: "HEALTH",
        label: "Health",
        icon: "✚",
        theme: "red",
    },
    {
        value: "EVENTS",
        label: "Events",
        icon: "📅",
        theme: "pink",
    },
    {
        value: "OTHER",
        label: "Other",
        icon: "◈",
        theme: "slate",
    },
];


// =====================================================
// 2. DEFAULT FORM VALUES
// =====================================================

// Used whenever the administrator creates a new resource.

const EMPTY_FORM = {
    title: "",
    description: "",
    category: "",
    location: "",
    openingHours: "",
    contactInfo: "",
    websiteUrl: "",
};


// =====================================================
// 3. HELPER FUNCTIONS
// =====================================================

// Retrieve the visual information associated with
// a particular campus resource category.

function getCategoryInfo(category) {

    return (
        CATEGORIES.find(
            (item) => item.value === category
        ) || CATEGORIES[CATEGORIES.length - 1]
    );
}


// Check that a website URL uses a safe HTTP
// or HTTPS protocol.
//
// The backend only checks the maximum string length,
// so we add this additional frontend validation.

function isValidWebsite(value) {

    if (!value.trim()) return true;

    try {

        const url = new URL(value.trim());

        return (
            url.protocol === "http:" ||
            url.protocol === "https:"
        );

    } catch {
        return false;
    }
}


// Only allow valid HTTP/HTTPS URLs to be opened
// from existing database records.

function getSafeWebsite(value) {

    if (!value || !isValidWebsite(value)) {
        return null;
    }

    return value.trim();
}


// =====================================================
// 4. MAIN COMPONENT
// =====================================================

export default function AdminCampusInfo({ token }) {

    // Campus resources retrieved from MySQL.
    const [resources, setResources] = useState([]);

    // Network request states.
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // User feedback.
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [formError, setFormError] = useState("");

    // Search and category filtering.
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] =
        useState("ALL");

    // Create and edit modal.
    const [formOpen, setFormOpen] = useState(false);
    const [editingResource, setEditingResource] =
        useState(null);

    const [formData, setFormData] = useState({
        ...EMPTY_FORM,
    });

    // Resource details modal.
    const [selectedResource, setSelectedResource] =
        useState(null);

    // Delete confirmation modal.
    const [resourceToDelete, setResourceToDelete] =
        useState(null);


    // =================================================
    // 5. RETRIEVE CAMPUS RESOURCES
    // =================================================

    async function loadResources() {

        setLoading(true);
        setError("");

        try {

            const data = await getAdminCampusInfo(token);

            if (!Array.isArray(data)) {
                throw new Error(
                    "Unexpected campus information response."
                );
            }

            setResources(data);

        } catch (err) {

            setError(
                err.message ||
                "Unable to retrieve campus resources."
            );

        } finally {

            setLoading(false);

        }
    }


    // Retrieve resources when this section is opened
    // or when the authentication token changes.

    useEffect(() => {

        loadResources();

    }, [token]);


    // =================================================
    // 6. DYNAMIC STATISTICS
    // =================================================

    const totalResources = resources.length;

    // Count distinct categories represented
    // in the existing campus resources.

    const activeCategories = new Set(
        resources
            .map((resource) => resource.category)
            .filter(Boolean)
    ).size;


    // Count resources with opening hours.

    const resourcesWithHours = resources.filter(
        (resource) =>
            resource.openingHours?.trim()
    ).length;


    // Count resources with valid website links.

    const resourcesWithWebsites = resources.filter(
        (resource) =>
            getSafeWebsite(resource.websiteUrl)
    ).length;


    // =================================================
    // 7. SEARCH AND FILTERING
    // =================================================

    const filteredResources = resources
        .filter((resource) => {

            const query = search.trim().toLowerCase();

            // Search across all meaningful resource fields.

            const searchableContent = [
                resource.id,
                resource.title,
                resource.description,
                resource.category,
                getCategoryInfo(resource.category).label,
                resource.location,
                resource.openingHours,
                resource.contactInfo,
                resource.websiteUrl,
            ]
                .filter((value) => value != null)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                searchableContent.includes(query);

            const matchesCategory =
                categoryFilter === "ALL" ||
                resource.category === categoryFilter;

            return matchesSearch && matchesCategory;

        })

        // Sort resources alphabetically by title.

        .sort((a, b) =>
            (a.title || "").localeCompare(b.title || "")
        );


    function clearFilters() {

        setSearch("");
        setCategoryFilter("ALL");

    }


    // =================================================
    // 8. OPEN CREATION FORM
    // =================================================

    function openCreateForm() {

        // No existing resource is being edited.

        setEditingResource(null);

        // Start with an empty form.

        setFormData({
            ...EMPTY_FORM,
        });

        setSelectedResource(null);
        setFormError("");
        setFormOpen(true);

    }


    // =================================================
    // 9. OPEN EDITING FORM
    // =================================================

    function openEditForm(resource) {

        setEditingResource(resource);

        // Populate the form with existing values.
        //
        // Null database values become empty strings
        // because React controlled inputs require
        // consistent input values.

        setFormData({
            title: resource.title ?? "",
            description: resource.description ?? "",
            category: resource.category ?? "",
            location: resource.location ?? "",
            openingHours: resource.openingHours ?? "",
            contactInfo: resource.contactInfo ?? "",
            websiteUrl: resource.websiteUrl ?? "",
        });

        setSelectedResource(null);
        setFormError("");
        setFormOpen(true);

    }


    // Close the creation or editing form.

    function closeForm() {

        // Prevent closing while an API request is running.

        if (saving) return;

        setFormOpen(false);
        setEditingResource(null);
        setFormError("");

    }


    // =================================================
    // 10. HANDLE FORM INPUT CHANGES
    // =================================================

    function handleInputChange(event) {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setFormError("");

    }


    // =================================================
    // 11. VALIDATE RESOURCE DATA
    // =================================================

    function validateForm() {

        // Same required fields as CampusInfoRequest.java.

        if (!formData.title.trim()) {
            return "A resource title is required.";
        }

        if (!formData.category) {
            return "Please select a resource category.";
        }

        if (
            !CATEGORIES.some(
                (category) =>
                    category.value === formData.category
            )
        ) {
            return "Please select a valid category.";
        }

        // Respect backend validation constraints.

        if (formData.title.trim().length > 255) {
            return "The title cannot exceed 255 characters.";
        }

        if (formData.description.length > 2000) {
            return "The description cannot exceed 2000 characters.";
        }

        const optionalFields = [
            ["location", "Location"],
            ["openingHours", "Opening hours"],
            ["contactInfo", "Contact information"],
            ["websiteUrl", "Website URL"],
        ];

        for (const [field, label] of optionalFields) {

            if (formData[field].trim().length > 255) {
                return `${label} cannot exceed 255 characters.`;
            }

        }

        if (!isValidWebsite(formData.websiteUrl)) {

            return (
                "Enter a valid website URL beginning " +
                "with http:// or https://."
            );

        }

        return "";

    }


    // =================================================
    // 12. CREATE OR UPDATE A RESOURCE
    // =================================================

    async function handleSaveResource(event) {

        event.preventDefault();

        if (saving) return;

        const validationError = validateForm();

        if (validationError) {

            setFormError(validationError);
            return;

        }

        setSaving(true);
        setFormError("");
        setError("");
        setSuccess("");

        // Construct the exact JSON structure expected
        // by CampusInfoRequest.java.
        //
        // Optional empty fields are stored as null.

        const payload = {
            title: formData.title.trim(),
            description: formData.description.trim() || null,
            category: formData.category,
            location: formData.location.trim() || null,
            openingHours:
                formData.openingHours.trim() || null,
            contactInfo:
                formData.contactInfo.trim() || null,
            websiteUrl:
                formData.websiteUrl.trim() || null,
        };

        try {

            if (editingResource) {

                // UPDATE: modify the existing record.

                await updateAdminCampusInfo(
                    token,
                    editingResource.id,
                    payload
                );

                setSuccess(
                    `"${payload.title}" was updated successfully.`
                );

            } else {

                // CREATE: insert a new record.

                await createAdminCampusInfo(
                    token,
                    payload
                );

                setSuccess(
                    `"${payload.title}" was created successfully.`
                );

            }

            // Close and reset the form.

            setFormOpen(false);
            setEditingResource(null);
            setFormData({ ...EMPTY_FORM });

            // Retrieve the current database state.

            await loadResources();

        } catch (err) {

            setFormError(
                err.message ||
                "Unable to save this campus resource."
            );

        } finally {

            setSaving(false);

        }

    }


    // =================================================
    // 13. DELETE A RESOURCE
    // =================================================

    async function handleDeleteResource() {

        if (!resourceToDelete || deleting) return;

        setDeleting(true);
        setError("");
        setFormError("");
        setSuccess("");

        try {

            await deleteAdminCampusInfo(
                token,
                resourceToDelete.id
            );

            setSuccess(
                `"${resourceToDelete.title}" was removed successfully.`
            );

            setResourceToDelete(null);
            setSelectedResource(null);

            // Reload resources to verify the deletion
            // was persisted in MySQL.

            await loadResources();

        } catch (err) {

            setFormError(
                err.message ||
                "Unable to delete this campus resource."
            );

        } finally {

            setDeleting(false);

        }

    }


    function openDeleteConfirmation(resource) {

        setSelectedResource(null);
        setFormError("");
        setResourceToDelete(resource);

    }


    // =================================================
    // 14. MAIN USER INTERFACE
    // =================================================

    return (

        <section className="aci-page">

            {/* =====================================
                PAGE HEADER
            ===================================== */}

            <header className="aci-header">

                <div>

                    <span className="aci-eyebrow">
                        ADMINISTRATION / CAMPUS RESOURCES
                    </span>

                    <h1>Campus Information</h1>

                    <p>
                        Manage the facilities, services and
                        resources available to your campus
                        community.
                    </p>

                </div>

                <div className="aci-header-actions">

                    <button
                        type="button"
                        className="aci-secondary-button"
                        onClick={loadResources}
                        disabled={loading || saving || deleting}
                    >
                        {loading ? "Refreshing..." : "↻ Refresh"}
                    </button>

                    <button
                        type="button"
                        className="aci-primary-button"
                        onClick={openCreateForm}
                    >
                        + Add resource
                    </button>

                </div>

            </header>


            {/* =====================================
                USER FEEDBACK
            ===================================== */}

            {success && (

                <div
                    className="aci-alert aci-alert-success"
                    role="status"
                >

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


            {error && (

                <div
                    className="aci-alert aci-alert-error"
                    role="alert"
                >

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


            {/* =====================================
                STATISTICS CARDS
            ===================================== */}

            <div className="aci-statistics">

                <article className="aci-stat-card">

                    <div className="aci-stat-icon aci-purple">
                        ▦
                    </div>

                    <span>Total resources</span>

                    <strong>
                        {loading ? "—" : totalResources}
                    </strong>

                    <small>
                        Available campus resources
                    </small>

                </article>


                <article className="aci-stat-card">

                    <div className="aci-stat-icon aci-blue">
                        ◈
                    </div>

                    <span>Active categories</span>

                    <strong>
                        {loading ? "—" : activeCategories}
                    </strong>

                    <small>
                        Out of {CATEGORIES.length} categories
                    </small>

                </article>


                <article className="aci-stat-card">

                    <div className="aci-stat-icon aci-orange">
                        ◷
                    </div>

                    <span>Opening hours</span>

                    <strong>
                        {loading ? "—" : resourcesWithHours}
                    </strong>

                    <small>
                        Resources with schedules
                    </small>

                </article>


                <article className="aci-stat-card">

                    <div className="aci-stat-icon aci-green">
                        ◎
                    </div>

                    <span>Website links</span>

                    <strong>
                        {loading ? "—" : resourcesWithWebsites}
                    </strong>

                    <small>
                        Resources with valid websites
                    </small>

                </article>

            </div>


            {/* =====================================
                CATEGORY SUMMARY
            ===================================== */}

            <div className="aci-category-panel">

                <div className="aci-category-heading">

                    <h2>Resource categories</h2>

                    <p>
                        Select a category to explore its resources.
                    </p>

                </div>

                <div className="aci-category-grid">

                    {CATEGORIES.map((category) => {

                        const count = resources.filter(
                            (resource) =>
                                resource.category === category.value
                        ).length;

                        return (

                            <button
                                type="button"
                                key={category.value}
                                className={
                                    `aci-category-card ${
                                        categoryFilter === category.value
                                            ? "aci-category-active"
                                            : ""
                                    }`
                                }
                                aria-pressed={
                                    categoryFilter === category.value
                                }
                                onClick={() =>
                                    setCategoryFilter(
                                        categoryFilter === category.value
                                            ? "ALL"
                                            : category.value
                                    )
                                }
                            >

                                <span
                                    className={
                                        `aci-category-icon aci-${category.theme}`
                                    }
                                >
                                    {category.icon}
                                </span>

                                <span className="aci-category-name">
                                    {category.label}
                                </span>

                                <strong>
                                    {loading ? "—" : count}
                                </strong>

                            </button>

                        );

                    })}

                </div>

            </div>


            {/* =====================================
                CAMPUS RESOURCES PANEL
            ===================================== */}

            <div className="aci-panel">

                <div className="aci-panel-header">

                    <div>

                        <h2>Campus resources</h2>

                        <p>
                            Browse and maintain campus information.
                        </p>

                    </div>

                    <span className="aci-result-count">

                        {filteredResources.length} of{" "}
                        {totalResources} resources

                    </span>

                </div>


                {/* SEARCH AND FILTERS */}

                <div className="aci-toolbar">

                    <div className="aci-search">

                        <span aria-hidden="true">⌕</span>

                        <input
                            type="search"
                            aria-label="Search campus resources"
                            placeholder="Search by name, location or category..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                    </div>

                    <select
                        aria-label="Filter resources by category"
                        value={categoryFilter}
                        onChange={(event) =>
                            setCategoryFilter(event.target.value)
                        }
                    >

                        <option value="ALL">
                            All categories
                        </option>

                        {CATEGORIES.map((category) => (

                            <option
                                key={category.value}
                                value={category.value}
                            >
                                {category.label}
                            </option>

                        ))}

                    </select>

                    <button
                        type="button"
                        className="aci-clear-button"
                        onClick={clearFilters}
                    >
                        Clear filters
                    </button>

                </div>


                {/* =================================
                    LOADING STATE
                ================================= */}

                {loading ? (

                    <div className="aci-resource-grid">

                        {[1, 2, 3, 4].map((item) => (

                            <div
                                key={item}
                                className="aci-skeleton"
                            >
                                <div />
                                <div />
                                <div />
                                <div />
                            </div>

                        ))}

                    </div>

                ) : error && resources.length === 0 ? (

                    /* ERROR STATE */

                    <div className="aci-empty">

                        <div className="aci-empty-icon">
                            !
                        </div>

                        <h3>Unable to load resources</h3>

                        <p>
                            Check your connection and try again.
                        </p>

                        <button
                            type="button"
                            className="aci-primary-button"
                            onClick={loadResources}
                        >
                            Try again
                        </button>

                    </div>

                ) : filteredResources.length === 0 ? (

                    /* EMPTY STATE */

                    <div className="aci-empty">

                        <div className="aci-empty-icon">
                            ◈
                        </div>

                        <h3>

                            {totalResources === 0
                                ? "No campus resources yet"
                                : "No matching resources"}

                        </h3>

                        <p>

                            {totalResources === 0
                                ? "Add your first campus resource to help students discover campus services."
                                : "Try adjusting your search or category filter."}

                        </p>

                        <button
                            type="button"
                            className="aci-primary-button"
                            onClick={
                                totalResources === 0
                                    ? openCreateForm
                                    : clearFilters
                            }
                        >

                            {totalResources === 0
                                ? "+ Add resource"
                                : "Clear filters"}

                        </button>

                    </div>

                ) : (

                    /* =============================
                        RESOURCE CARDS
                    ============================= */

                    <div className="aci-resource-grid">

                        {filteredResources.map((resource) => {

                            const category = getCategoryInfo(
                                resource.category
                            );

                            return (

                                <article
                                    key={resource.id}
                                    className="aci-resource-card"
                                >

                                    <div className="aci-resource-top">

                                        <div
                                            className={
                                                `aci-resource-icon aci-${category.theme}`
                                            }
                                        >
                                            {category.icon}
                                        </div>

                                        <span
                                            className={
                                                `aci-category-badge aci-${category.theme}`
                                            }
                                        >
                                            {category.label}
                                        </span>

                                    </div>


                                    <span className="aci-resource-id">
                                        RESOURCE #{resource.id}
                                    </span>

                                    <h3>{resource.title}</h3>

                                    <p className="aci-resource-description">

                                        {resource.description ||
                                            "No description provided."}

                                    </p>


                                    {/* RESOURCE INFORMATION */}

                                    <div className="aci-resource-meta">

                                        <div>

                                            <span
                                                className="aci-meta-icon"
                                                aria-hidden="true"
                                            >
                                                ⌖
                                            </span>

                                            <div>

                                                <small>Location</small>

                                                <strong>
                                                    {resource.location ||
                                                        "Not specified"}
                                                </strong>

                                            </div>

                                        </div>


                                        <div>

                                            <span
                                                className="aci-meta-icon"
                                                aria-hidden="true"
                                            >
                                                ◷
                                            </span>

                                            <div>

                                                <small>Opening hours</small>

                                                <strong>
                                                    {resource.openingHours ||
                                                        "Not specified"}
                                                </strong>

                                            </div>

                                        </div>


                                        <div>

                                            <span
                                                className="aci-meta-icon"
                                                aria-hidden="true"
                                            >
                                                ✉
                                            </span>

                                            <div>

                                                <small>Contact</small>

                                                <strong>
                                                    {resource.contactInfo ||
                                                        "Not specified"}
                                                </strong>

                                            </div>

                                        </div>

                                    </div>


                                    {/* RESOURCE ACTIONS */}

                                    <div className="aci-resource-footer">

                                        <button
                                            type="button"
                                            className="aci-details-button"
                                            onClick={() =>
                                                setSelectedResource(resource)
                                            }
                                        >
                                            View details
                                        </button>

                                        <div className="aci-resource-actions">

                                            <button
                                                type="button"
                                                className="aci-edit-button"
                                                onClick={() =>
                                                    openEditForm(resource)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="aci-delete-button"
                                                onClick={() =>
                                                    openDeleteConfirmation(
                                                        resource
                                                    )
                                                }
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </div>

                                </article>

                            );

                        })}

                    </div>

                )}

            </div>


            {/* =====================================
                15. CREATE / EDIT RESOURCE MODAL
            ===================================== */}

            {formOpen && (

                <div
                    className="aci-modal-overlay"
                    onClick={closeForm}
                >

                    <div
                        className="aci-modal aci-form-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="aci-form-title"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="aci-modal-header">

                            <div>

                                <span className="aci-eyebrow">

                                    {editingResource
                                        ? "UPDATE CAMPUS INFORMATION"
                                        : "NEW CAMPUS RESOURCE"}

                                </span>

                                <h2 id="aci-form-title">

                                    {editingResource
                                        ? "Edit resource"
                                        : "Add campus resource"}

                                </h2>

                                <p>

                                    {editingResource
                                        ? "Update the information available to students."
                                        : "Create a new facility, service or campus resource."}

                                </p>

                            </div>

                            <button
                                type="button"
                                className="aci-close-button"
                                aria-label="Close resource form"
                                disabled={saving}
                                onClick={closeForm}
                            >
                                ×
                            </button>

                        </div>


                        <form
                            className="aci-form"
                            onSubmit={handleSaveResource}
                        >

                            <div className="aci-modal-body">

                                {formError && (

                                    <div
                                        className="aci-alert aci-alert-error"
                                        role="alert"
                                    >
                                        {formError}
                                    </div>

                                )}


                                {/* BASIC INFORMATION */}

                                <div className="aci-form-section">

                                    <h3>Basic information</h3>

                                    <p>
                                        Identify the campus resource.
                                    </p>

                                    <div className="aci-form-grid">

                                        <label className="aci-field aci-full-width">

                                            <span>
                                                Resource title
                                                <b> *</b>
                                            </span>

                                            <input
                                                type="text"
                                                name="title"
                                                value={formData.title}
                                                onChange={handleInputChange}
                                                maxLength={255}
                                                placeholder="e.g. University Library"
                                                required
                                                disabled={saving}
                                            />

                                        </label>


                                        <label className="aci-field aci-full-width">

                                            <span>
                                                Category
                                                <b> *</b>
                                            </span>

                                            <select
                                                name="category"
                                                value={formData.category}
                                                onChange={handleInputChange}
                                                required
                                                disabled={saving}
                                            >

                                                <option value="">
                                                    Select a category
                                                </option>

                                                {CATEGORIES.map((category) => (

                                                    <option
                                                        key={category.value}
                                                        value={category.value}
                                                    >
                                                        {category.label}
                                                    </option>

                                                ))}

                                            </select>

                                        </label>


                                        <label className="aci-field aci-full-width">

                                            <span>Description</span>

                                            <textarea
                                                name="description"
                                                value={formData.description}
                                                onChange={handleInputChange}
                                                maxLength={2000}
                                                rows={5}
                                                placeholder="Describe the resource and its purpose..."
                                                disabled={saving}
                                            />

                                            <small className="aci-character-count">

                                                {formData.description.length}
                                                /2000 characters

                                            </small>

                                        </label>

                                    </div>

                                </div>


                                {/* LOCATION AND AVAILABILITY */}

                                <div className="aci-form-section">

                                    <h3>Location and availability</h3>

                                    <p>
                                        Help students find and access the resource.
                                    </p>

                                    <div className="aci-form-grid">

                                        <label className="aci-field">

                                            <span>Location</span>

                                            <input
                                                type="text"
                                                name="location"
                                                value={formData.location}
                                                onChange={handleInputChange}
                                                maxLength={255}
                                                placeholder="e.g. Building A, first floor"
                                                disabled={saving}
                                            />

                                        </label>


                                        <label className="aci-field">

                                            <span>Opening hours</span>

                                            <input
                                                type="text"
                                                name="openingHours"
                                                value={formData.openingHours}
                                                onChange={handleInputChange}
                                                maxLength={255}
                                                placeholder="e.g. Mon–Fri, 08:00–18:00"
                                                disabled={saving}
                                            />

                                        </label>

                                    </div>

                                </div>


                                {/* CONTACT AND WEBSITE */}

                                <div className="aci-form-section">

                                    <h3>Contact and online information</h3>

                                    <p>
                                        Provide additional ways to access the service.
                                    </p>

                                    <div className="aci-form-grid">

                                        <label className="aci-field aci-full-width">

                                            <span>Contact information</span>

                                            <input
                                                type="text"
                                                name="contactInfo"
                                                value={formData.contactInfo}
                                                onChange={handleInputChange}
                                                maxLength={255}
                                                placeholder="Email address or phone number"
                                                disabled={saving}
                                            />

                                        </label>


                                        <label className="aci-field aci-full-width">

                                            <span>Website URL</span>

                                            <input
                                                type="url"
                                                name="websiteUrl"
                                                value={formData.websiteUrl}
                                                onChange={handleInputChange}
                                                maxLength={255}
                                                placeholder="https://example.com"
                                                disabled={saving}
                                            />

                                            <small>
                                                Optional. Use a complete HTTP or HTTPS URL.
                                            </small>

                                        </label>

                                    </div>

                                </div>


                                <div className="aci-form-notice">

                                    Changes will be saved to the shared
                                    campus database and become available
                                    to students when they retrieve the
                                    updated campus information.

                                </div>

                            </div>


                            {/* FORM FOOTER */}

                            <div className="aci-modal-footer">

                                <span className="aci-required-note">
                                    * Required fields
                                </span>

                                <div className="aci-modal-actions">

                                    <button
                                        type="button"
                                        className="aci-secondary-button"
                                        onClick={closeForm}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="aci-primary-button"
                                        disabled={saving}
                                    >

                                        {saving
                                            ? "Saving..."
                                            : editingResource
                                                ? "Save changes"
                                                : "Create resource"}

                                    </button>

                                </div>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* =====================================
                16. RESOURCE DETAILS MODAL
            ===================================== */}

            {selectedResource && (

                <div
                    className="aci-modal-overlay"
                    onClick={() =>
                        setSelectedResource(null)
                    }
                >

                    <div
                        className="aci-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="aci-details-title"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="aci-modal-header">

                            <div>

                                <span className="aci-eyebrow">
                                    CAMPUS RESOURCE #{selectedResource.id}
                                </span>

                                <h2 id="aci-details-title">

                                    {selectedResource.title}

                                </h2>

                                <p>

                                    {getCategoryInfo(
                                        selectedResource.category
                                    ).label}

                                </p>

                            </div>

                            <button
                                type="button"
                                className="aci-close-button"
                                aria-label="Close resource details"
                                onClick={() =>
                                    setSelectedResource(null)
                                }
                            >
                                ×
                            </button>

                        </div>


                        <div className="aci-modal-body">

                            <div className="aci-detail-section">

                                <h3>About this resource</h3>

                                <p>
                                    {selectedResource.description ||
                                        "No description provided."}
                                </p>

                            </div>


                            <div className="aci-detail-grid">

                                <div>

                                    <small>Resource ID</small>

                                    <strong>
                                        #{selectedResource.id}
                                    </strong>

                                </div>

                                <div>

                                    <small>Category</small>

                                    <strong>

                                        {getCategoryInfo(
                                            selectedResource.category
                                        ).label}

                                    </strong>

                                </div>

                                <div>

                                    <small>Location</small>

                                    <strong>
                                        {selectedResource.location ||
                                            "Not specified"}
                                    </strong>

                                </div>

                                <div>

                                    <small>Opening hours</small>

                                    <strong>
                                        {selectedResource.openingHours ||
                                            "Not specified"}
                                    </strong>

                                </div>

                                <div>

                                    <small>Contact information</small>

                                    <strong>
                                        {selectedResource.contactInfo ||
                                            "Not specified"}
                                    </strong>

                                </div>

                                <div>

                                    <small>Website</small>

                                    {getSafeWebsite(
                                        selectedResource.websiteUrl
                                    ) ? (

                                        <a
                                            href={getSafeWebsite(
                                                selectedResource.websiteUrl
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            Visit website ↗
                                        </a>

                                    ) : (

                                        <strong>
                                            No valid website provided
                                        </strong>

                                    )}

                                </div>

                            </div>


                            <div className="aci-detail-notice">

                                This resource is available through
                                the student campus information interface.

                            </div>

                        </div>


                        <div className="aci-modal-footer">

                            <button
                                type="button"
                                className="aci-danger-button"
                                onClick={() =>
                                    openDeleteConfirmation(
                                        selectedResource
                                    )
                                }
                            >
                                Delete resource
                            </button>

                            <div className="aci-modal-actions">

                                <button
                                    type="button"
                                    className="aci-secondary-button"
                                    onClick={() =>
                                        setSelectedResource(null)
                                    }
                                >
                                    Close
                                </button>

                                <button
                                    type="button"
                                    className="aci-primary-button"
                                    onClick={() =>
                                        openEditForm(selectedResource)
                                    }
                                >
                                    Edit resource
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* =====================================
                17. DELETE CONFIRMATION MODAL
            ===================================== */}

            {resourceToDelete && (

                <div
                    className="aci-modal-overlay"
                    onClick={() => {

                        if (!deleting) {
                            setResourceToDelete(null);
                        }

                    }}
                >

                    <div
                        className="aci-modal aci-confirm-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="aci-delete-title"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="aci-confirm-content">

                            <div className="aci-confirm-icon">
                                !
                            </div>

                            <h2 id="aci-delete-title">
                                Delete campus resource?
                            </h2>

                            <p>
                                You are about to permanently remove
                                this resource from CompusConnect.
                            </p>

                            <div className="aci-delete-summary">

                                <small>RESOURCE TO REMOVE</small>

                                <strong>
                                    {resourceToDelete.title}
                                </strong>

                                <span>

                                    {getCategoryInfo(
                                        resourceToDelete.category
                                    ).label}

                                    {" · "}

                                    Resource #{resourceToDelete.id}

                                </span>

                            </div>


                            <div className="aci-delete-warning">

                                Students will no longer receive this
                                resource when loading campus information.
                                This action cannot be undone from the
                                dashboard.

                            </div>


                            {formError && (

                                <div
                                    className="aci-alert aci-alert-error"
                                    role="alert"
                                >
                                    {formError}
                                </div>

                            )}

                        </div>


                        <div className="aci-modal-footer aci-confirm-footer">

                            <button
                                type="button"
                                className="aci-secondary-button"
                                disabled={deleting}
                                onClick={() => {

                                    setResourceToDelete(null);
                                    setFormError("");

                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="aci-danger-button"
                                disabled={deleting}
                                onClick={handleDeleteResource}
                            >

                                {deleting
                                    ? "Deleting..."
                                    : "Delete resource"}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </section>

    );

}
