
import { useEffect, useState, useRef } from "react";

import {
    Search,
    X,
    Heart,
    Compass,
    MapPin,
    Clock3,
    ArrowUpRight,
    RefreshCw,
    AlertCircle,
    Phone,
    Globe,
    LayoutGrid
} from "lucide-react";

import CampusInfoCard, {
    CAMPUS_CATEGORIES
} from "../components/CampusInfoCard";

import { getAllCampusInfo } from "../services/campusInfoService";

import "./CampusInfo.css";

const CATEGORIES = [
    "ALL",
    "STUDY_SPACES",
    "FOOD",
    "TRANSPORT",
    "ADMINISTRATION",
    "SPORT",
    "HEALTH",
    "EVENTS",
    "OTHER"
];

function formatCategory(category) {
    if (category === "ALL") return "All resources";

    return (
        CAMPUS_CATEGORIES[category]?.label ||
        "Other resources"
    );
}

// Only allow normal website links.
function getSafeWebsite(value) {
    if (!value) return null;

    try {
        const url = new URL(value);

        if (
            url.protocol === "https:" ||
            url.protocol === "http:"
        ) {
            return url.href;
        }
    } catch {
        return null;
    }

    return null;
}

function CampusInfo() {

    const [campusItems, setCampusItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedCategory, setSelectedCategory] =
        useState("ALL");

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedItem, setSelectedItem] = useState(null);

    const modalRef = useRef(null);

    // Preserve the existing saved favorites.
    const [favorites, setFavorites] = useState(() => {
        try {
            const saved =
                localStorage.getItem("campusFavorites");

            const parsed = saved ? JSON.parse(saved) : [];

            return Array.isArray(parsed) ? parsed : [];

        } catch {
            return [];
        }
    });

    const [showFavoritesOnly, setShowFavoritesOnly] =
        useState(false);

    // Retrieve real campus resources from the backend.
    async function loadCampusInfo() {
        setLoading(true);
        setError("");

        try {
            const data = await getAllCampusInfo();

            if (!Array.isArray(data)) {
                throw new Error(
                    "The server returned an invalid campus information list."
                );
            }

            setCampusItems(data);

        } catch (err) {
            setError(
                err.message ||
                "Unable to load campus information."
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCampusInfo();
    }, []);

    // Persist favorites locally.
    useEffect(() => {
        try {
            localStorage.setItem(
                "campusFavorites",
                JSON.stringify(favorites)
            );
        } catch {
            console.warn("Unable to save campus favorites.");
        }
    }, [favorites]);

    function isFavorite(itemId) {
        return favorites.some(
            id => String(id) === String(itemId)
        );
    }

    function toggleFavorite(itemId) {
        setFavorites(previous => {

            const exists = previous.some(
                id => String(id) === String(itemId)
            );

            if (exists) {
                return previous.filter(
                    id => String(id) !== String(itemId)
                );
            }

            return [...previous, itemId];
        });
    }

    // Preserve category, text and favorite filtering.
    const filteredItems = campusItems.filter(item => {

        const search = searchTerm.trim().toLowerCase();

        const searchableText = [
            item.title,
            item.description,
            item.location,
            formatCategory(item.category)
        ]
            .map(value => String(value || ""))
            .join(" ")
            .toLowerCase();

        const matchesCategory =
            selectedCategory === "ALL" ||
            item.category === selectedCategory;

        const matchesSearch =
            !search || searchableText.includes(search);

        const matchesFavorites =
            !showFavoritesOnly || isFavorite(item.id);

        return (
            matchesCategory &&
            matchesSearch &&
            matchesFavorites
        );
    });

    const favoriteCount = campusItems.filter(
        item => isFavorite(item.id)
    ).length;

    function clearFilters() {
        setSelectedCategory("ALL");
        setSearchTerm("");
        setShowFavoritesOnly(false);
    }

    // Manage keyboard accessibility and modal scrolling.
    useEffect(() => {
        if (!selectedItem) return;

        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        modalRef.current?.querySelector("button")?.focus();

        function handleKeyDown(event) {

            if (event.key === "Escape") {
                setSelectedItem(null);
                return;
            }

            // Keep keyboard focus inside the open dialog.
            if (event.key === "Tab") {

                const focusable =
                    modalRef.current?.querySelectorAll(
                        'button, a[href], input, select, textarea, [tabindex="0"]'
                    );

                if (!focusable?.length) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (
                    event.shiftKey &&
                    document.activeElement === first
                ) {
                    event.preventDefault();
                    last.focus();

                } else if (
                    !event.shiftKey &&
                    document.activeElement === last
                ) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

            document.body.style.overflow =
                previousOverflow;

            previousFocus?.focus();
        };

    }, [selectedItem]);

    const modalCategory = selectedItem
        ? CAMPUS_CATEGORIES[selectedItem.category] ||
          CAMPUS_CATEGORIES.OTHER
        : null;

    const ModalIcon = modalCategory?.icon || Compass;

    const website = getSafeWebsite(
        selectedItem?.websiteUrl
    );

    return (
        <section
            id="campus"
            className="campus-collection"
        >

            {/* Editorial section heading */}
            <div className="collection-heading">

                <div className="collection-heading-main">

                    <span className="cc-eyebrow">
                        01 — THE CAMPUS COLLECTION
                    </span>

                    <h2>
                        Your campus.
                        <em>Rediscovered.</em>
                    </h2>

                </div>

                <div className="collection-heading-description">

                    <p>
                        From quiet corners to vibrant meeting
                        spaces, discover the facilities and
                        experiences that make our campus
                        a place to belong.
                    </p>

                    <span>
                        <MapPin size={15} />
                        UM6P — RABAT, MOROCCO
                    </span>

                </div>

            </div>

            {/* Live information summary */}
            {!loading && !error && (
                <div className="collection-summary">

                    <div>
                        <strong>{campusItems.length}</strong>
                        <span>Campus resources</span>
                    </div>

                    <div>
                        <strong>
                            {
                                new Set(
                                    campusItems
                                        .map(item => item.category)
                                        .filter(Boolean)
                                ).size
                            }
                        </strong>

                        <span>Resource categories</span>
                    </div>

                    <div>
                        <strong>{favoriteCount}</strong>
                        <span>Your saved places</span>
                    </div>

                </div>
            )}

            {/* Search and saved resources */}
            <div className="collection-toolbar">

                <div className="collection-search">

                    <Search size={21} strokeWidth={1.5} />

                    <input
                        type="search"
                        placeholder="Find a place, service or resource..."
                        value={searchTerm}
                        onChange={event =>
                            setSearchTerm(event.target.value)
                        }
                        aria-label="Search campus resources"
                    />

                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm("")}
                            aria-label="Clear search"
                        >
                            <X size={18} />
                        </button>
                    )}

                </div>

                <button
                    type="button"
                    className={`collection-saved-button ${
                        showFavoritesOnly
                            ? "collection-saved-active"
                            : ""
                    }`}
                    onClick={() =>
                        setShowFavoritesOnly(previous => !previous)
                    }
                    aria-pressed={showFavoritesOnly}
                >
                    <Heart
                        size={19}
                        strokeWidth={1.6}
                        fill={
                            showFavoritesOnly
                                ? "currentColor"
                                : "none"
                        }
                    />

                    Saved places

                    <span>{favoriteCount}</span>

                </button>

            </div>

            {/* Category navigation */}
            <div
                className="collection-filters"
                aria-label="Filter campus resources by category"
            >

                {CATEGORIES.map(category => {

                    const CategoryIcon =
                        category === "ALL"
                            ? LayoutGrid
                            : CAMPUS_CATEGORIES[category].icon;

                    return (
                        <button
                            key={category}
                            type="button"
                            className={
                                selectedCategory === category
                                    ? "collection-filter-active"
                                    : ""
                            }
                            onClick={() =>
                                setSelectedCategory(category)
                            }
                            aria-pressed={
                                selectedCategory === category
                            }
                        >

                            <CategoryIcon
                                size={16}
                                strokeWidth={1.6}
                            />

                            {formatCategory(category)}

                        </button>
                    );

                })}

            </div>

            {/* Loading state */}
            {loading ? (

                <div
                    className="collection-loading"
                    role="status"
                >

                    <RefreshCw
                        size={26}
                        className="collection-spinner"
                    />

                    <p>Discovering your campus...</p>

                </div>

            ) : error ? (

                <div
                    className="collection-empty"
                    role="alert"
                >

                    <AlertCircle size={42} strokeWidth={1.3} />

                    <h3>Something went wrong.</h3>

                    <p>{error}</p>

                    <button
                        type="button"
                        className="collection-primary-button"
                        onClick={loadCampusInfo}
                    >
                        Try again
                        <RefreshCw size={17} />
                    </button>

                </div>

            ) : (

                <>

                    <div className="collection-results">

                        <p aria-live="polite">

                            <strong>{filteredItems.length}</strong>

                            {" "}

                            {filteredItems.length === 1
                                ? "resource"
                                : "resources"}

                            {" available"}

                        </p>

                        {(
                            selectedCategory !== "ALL" ||
                            searchTerm ||
                            showFavoritesOnly
                        ) && (
                            <button
                                type="button"
                                onClick={clearFilters}
                            >
                                <X size={14} />
                                Clear filters
                            </button>
                        )}

                    </div>

                    {filteredItems.length > 0 ? (

                        <div className="collection-grid">

                            {filteredItems.map(item => (

                                <CampusInfoCard
                                    key={item.id}
                                    title={
                                        item.title ||
                                        "Untitled resource"
                                    }
                                    description={
                                        item.description ||
                                        "No description available."
                                    }
                                    category={
                                        item.category || "OTHER"
                                    }
                                    location={
                                        item.location ||
                                        "Location not specified"
                                    }
                                    openingHours={
                                        item.openingHours ||
                                        "Hours not specified"
                                    }
                                    favorite={isFavorite(item.id)}
                                    onToggleFavorite={() =>
                                        toggleFavorite(item.id)
                                    }
                                    onClick={() =>
                                        setSelectedItem(item)
                                    }
                                />

                            ))}

                        </div>

                    ) : (

                        <div className="collection-empty">

                            {showFavoritesOnly
                                ? <Heart size={44} strokeWidth={1.2} />
                                : <Compass size={44} strokeWidth={1.2} />
                            }

                            <h3>
                                {showFavoritesOnly
                                    ? "No matching saved places."
                                    : "Nothing to discover here yet."}
                            </h3>

                            <p>
                                Try adjusting your search or
                                exploring another category.
                            </p>

                            <button
                                type="button"
                                className="collection-primary-button"
                                onClick={clearFilters}
                            >
                                Explore all resources
                                <ArrowUpRight size={17} />
                            </button>

                        </div>

                    )}

                </>

            )}

            {/* Campus resource details */}
            {selectedItem && (

                <div
                    className="collection-modal-overlay"
                    onClick={event => {
                        if (event.target === event.currentTarget) {
                            setSelectedItem(null);
                        }
                    }}
                >

                    <div
                        ref={modalRef}
                        className="collection-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="collection-modal-title"
                    >

                        <div
                            className="collection-modal-header"
                            style={{
                                background: modalCategory.color
                            }}
                        >

                            <button
                                type="button"
                                className="collection-modal-close"
                                onClick={() => setSelectedItem(null)}
                                aria-label="Close details"
                            >
                                <X size={23} />
                            </button>

                            <ModalIcon
                                size={48}
                                strokeWidth={1}
                            />

                            <span>
                                {modalCategory.label}
                            </span>

                            <h2 id="collection-modal-title">
                                {selectedItem.title || "Campus resource"}
                            </h2>

                        </div>

                        <div className="collection-modal-body">

                            <span className="cc-eyebrow">
                                ABOUT THIS RESOURCE
                            </span>

                            <p className="collection-modal-description">
                                {selectedItem.description ||
                                    "No description available."}
                            </p>

                            <div className="collection-modal-info">

                                <div>
                                    <MapPin size={21} />

                                    <div>
                                        <span>Location</span>
                                        <strong>
                                            {selectedItem.location ||
                                                "Not specified"}
                                        </strong>
                                    </div>
                                </div>

                                <div>
                                    <Clock3 size={21} />

                                    <div>
                                        <span>Opening hours</span>
                                        <strong>
                                            {selectedItem.openingHours ||
                                                "Not specified"}
                                        </strong>
                                    </div>
                                </div>

                                {selectedItem.contactInfo && (

                                    <div>
                                        <Phone size={20} />

                                        <div>
                                            <span>Contact information</span>

                                            <strong>
                                                {selectedItem.contactInfo}
                                            </strong>
                                        </div>
                                    </div>

                                )}

                                {website && (

                                    <div>
                                        <Globe size={21} />

                                        <div>
                                            <span>Website</span>

                                            <a
                                                href={website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Visit website
                                                <ArrowUpRight size={15} />
                                            </a>
                                        </div>
                                    </div>

                                )}

                            </div>

                            <div className="collection-modal-actions">

                                <button
                                    type="button"
                                    className="collection-modal-save"
                                    onClick={() =>
                                        toggleFavorite(selectedItem.id)
                                    }
                                    aria-pressed={
                                        isFavorite(selectedItem.id)
                                    }
                                >

                                    <Heart
                                        size={18}
                                        fill={
                                            isFavorite(selectedItem.id)
                                                ? "currentColor"
                                                : "none"
                                        }
                                    />

                                    {isFavorite(selectedItem.id)
                                        ? "Saved"
                                        : "Save place"}

                                </button>

                                <button
                                    type="button"
                                    className="collection-primary-button"
                                    onClick={() =>
                                        setSelectedItem(null)
                                    }
                                >
                                    Done
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </section>
    );
}

export default CampusInfo;
