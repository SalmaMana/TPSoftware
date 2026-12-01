
import { useEffect, useState } from "react";
import CampusInfoCard from "../components/CampusInfoCard";
import { getAllCampusInfo } from "../services/campusInfoService";

const CATEGORIES = [
    "ALL",
    "STUDY_SPACES",
    "FOOD",
    "TRANSPORT",
    "ADMINISTRATION",
    "SPORT",
    "HEALTH",
    "EVENTS",
    "OTHER",
];

function formatCategory(category) {
    if (category === "ALL") return "All";

    return category
        .split("_")
        .map(
            (word) =>
                word.charAt(0) + word.slice(1).toLowerCase()
        )
        .join(" ");
}

function CampusInfo() {
    const [campusItems, setCampusItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedItem, setSelectedItem] = useState(null);

    const [favorites, setFavorites] = useState(() => {
        try {
            const saved = localStorage.getItem("campusFavorites");
            const parsed = saved ? JSON.parse(saved) : [];

            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });

    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

    // Load campus information from the backend.
    async function loadCampusInfo() {
        setLoading(true);
        setError("");

        try {
            const data = await getAllCampusInfo();

            if (!Array.isArray(data)) {
                throw new Error("The server returned an invalid campus information list.");
            }

            setCampusItems(data);
        } catch (err) {
            setError(
                err.message || "Unable to load campus information."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCampusInfo();
    }, []);

    // Save favorites whenever they change.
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

    // Compare IDs consistently, even if one is a number and the other a string.
    function isFavorite(itemId) {
        return favorites.some(
            (favoriteId) => String(favoriteId) === String(itemId)
        );
    }

    function toggleFavorite(itemId) {
        setFavorites((previousFavorites) => {
            const alreadyFavorite = previousFavorites.some(
                (id) => String(id) === String(itemId)
            );

            if (alreadyFavorite) {
                return previousFavorites.filter(
                    (id) => String(id) !== String(itemId)
                );
            }

            return [...previousFavorites, itemId];
        });
    }

    // Filter campus resources.
    const filteredItems = campusItems.filter((item) => {
        const title = String(item.title || "");
        const description = String(item.description || "");
        const location = String(item.location || "");
        const category = String(item.category || "");

        const search = searchTerm.trim().toLowerCase();

        const matchesCategory =
            selectedCategory === "ALL" ||
            category === selectedCategory;

        const matchesSearch =
            !search ||
            title.toLowerCase().includes(search) ||
            description.toLowerCase().includes(search) ||
            location.toLowerCase().includes(search);

        const matchesFavorites =
            !showFavoritesOnly || isFavorite(item.id);

        return (
            matchesCategory &&
            matchesSearch &&
            matchesFavorites
        );
    });

    // Close the details modal with Escape.
    useEffect(() => {
        if (!selectedItem) return;

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setSelectedItem(null);
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [selectedItem]);

    function clearFilters() {
        setSelectedCategory("ALL");
        setSearchTerm("");
        setShowFavoritesOnly(false);
    }

    if (loading) {
        return (
            <section id="campus" className="campus-section">
                <h2>Explore Your Campus</h2>
                <p role="status">Loading campus information...</p>
            </section>
        );
    }

    if (error) {
        return (
            <section id="campus" className="campus-section">
                <h2>Explore Your Campus</h2>

                <p className="no-results" role="alert">
                    {error}
                </p>

                <button
                    className="modal-action"
                    onClick={loadCampusInfo}
                >
                    Try Again
                </button>
            </section>
        );
    }

    return (
        <section id="campus" className="campus-section">
            <h2>Explore Your Campus</h2>

            <p>
                Discover the services, facilities, and resources
                available at your university.
            </p>

            {/* Search */}
            <div className="campus-search">
                <input
                    type="search"
                    placeholder="Search campus facilities..."
                    value={searchTerm}
                    onChange={(event) =>
                        setSearchTerm(event.target.value)
                    }
                    aria-label="Search campus facilities"
                />

                {searchTerm && (
                    <button
                        type="button"
                        className="clear-search"
                        onClick={() => setSearchTerm("")}
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* Category filters */}
            <div
                className="category-filters"
                aria-label="Filter by category"
            >
                {CATEGORIES.map((category) => (
                    <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={
                            selectedCategory === category ? "active" : ""
                        }
                        aria-pressed={selectedCategory === category}
                    >
                        {formatCategory(category)}
                    </button>
                ))}
            </div>

            {/* Favorites filter */}
            <div className="favorites-filter">
                <button
                    type="button"
                    className={
                        showFavoritesOnly ? "favorites-active" : ""
                    }
                    onClick={() =>
                        setShowFavoritesOnly((previous) => !previous)
                    }
                    aria-pressed={showFavoritesOnly}
                >
                    {showFavoritesOnly
                        ? "♥ Showing Favorites"
                        : "♡ Show Favorites"}
                </button>
            </div>

            <p className="results-count" aria-live="polite">
                {filteredItems.length} campus{" "}
                {filteredItems.length === 1 ? "item" : "items"} found
            </p>

            {/* Campus resources */}
            {filteredItems.length > 0 ? (
                <div className="campus-content">
                    {filteredItems.map((item) => {
                        const favorite = isFavorite(item.id);

                        return (
                            <div
                                className="campus-card-wrapper"
                                key={item.id}
                            >
                                <CampusInfoCard
                                    title={item.title || "Untitled resource"}
                                    description={
                                        item.description || "No description available."
                                    }
                                    category={item.category || "OTHER"}
                                    location={item.location || "Location not specified"}
                                    openingHours={
                                        item.openingHours || "Hours not specified"
                                    }
                                    onClick={() => setSelectedItem(item)}
                                />

                                <button
                                    type="button"
                                    className={`favorite-button ${
                                        favorite ? "is-favorite" : ""
                                    }`}
                                    onClick={() => toggleFavorite(item.id)}
                                    aria-label={
                                        favorite
                                            ? `Remove ${item.title} from favorites`
                                            : `Add ${item.title} to favorites`
                                    }
                                    aria-pressed={favorite}
                                >
                                    {favorite
                                        ? "♥ Remove from favorites"
                                        : "♡ Add to favorites"}
                                </button>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="no-results">
                    <p>
                        {showFavoritesOnly
                            ? "You have no matching favorite campus items."
                            : "No campus information matches your search."}
                    </p>

                    <button
                        type="button"
                        className="clear-search"
                        onClick={clearFilters}
                    >
                        Clear filters
                    </button>
                </div>
            )}

            {/* Resource details modal */}
            {selectedItem && (
                <div
                    className="modal-overlay"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedItem(null);
                        }
                    }}
                >
                    <div
                        className="campus-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-title"
                    >
                        <button
                            type="button"
                            className="modal-close"
                            onClick={() => setSelectedItem(null)}
                            aria-label="Close details"
                        >
                            &times;
                        </button>

                        <span className="campus-category">
                            {formatCategory(
                                selectedItem.category || "OTHER"
                            )}
                        </span>

                        <h3 id="modal-title">
                            {selectedItem.title || "Untitled resource"}
                        </h3>

                        <p className="modal-description">
                            {selectedItem.description ||
                                "No description available."}
                        </p>

                        <div className="modal-details">
                            <p>
                                <strong>Location:</strong>{" "}
                                {selectedItem.location ||
                                    "Not specified"}
                            </p>

                            <p>
                                <strong>Opening hours:</strong>{" "}
                                {selectedItem.openingHours ||
                                    "Not specified"}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="modal-action"
                            onClick={() => setSelectedItem(null)}
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default CampusInfo;
