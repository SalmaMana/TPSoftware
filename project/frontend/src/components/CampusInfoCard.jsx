
import { useState } from "react";

import {
    BookOpen,
    Utensils,
    Bus,
    Landmark,
    Dumbbell,
    HeartPulse,
    CalendarDays,
    Compass,
    MapPin,
    Clock3,
    Heart,
    ArrowUpRight
} from "lucide-react";

// Category information and associated photographs.
export const CAMPUS_CATEGORIES = {
    STUDY_SPACES: {
        label: "Study spaces",
        icon: BookOpen,
        color: "#183b30",
        image: "library.jpg"
    },
    FOOD: {
        label: "Food & dining",
        icon: Utensils,
        color: "#705640",
        image: "cafeteria.jpg"
    },
    TRANSPORT: {
        label: "Transport",
        icon: Bus,
        color: "#344d55",
        image: "shuttle.jpg"
    },
    ADMINISTRATION: {
        label: "Administration",
        icon: Landmark,
        color: "#263b35",
        image: "admin.jpg"
    },
    SPORT: {
        label: "Sport & fitness",
        icon: Dumbbell,
        color: "#405b43",
        image: "sports.jpg"
    },
    HEALTH: {
        label: "Health & wellbeing",
        icon: HeartPulse,
        color: "#65534c",
        image: "health.jpg"
    },
    EVENTS: {
        label: "Events",
        icon: CalendarDays,
        color: "#51445e",
        image: "event.jpg"
    },
    OTHER: {
        label: "Other resources",
        icon: Compass,
        color: "#34483f",
        image: "hero.png"
    }
};

function CampusInfoCard({
    title,
    description,
    category,
    location,
    openingHours,
    favorite = false,
    onToggleFavorite,
    onClick
}) {

    const categoryInfo =
        CAMPUS_CATEGORIES[category] ||
        CAMPUS_CATEGORIES.OTHER;

    const Icon = categoryInfo.icon;

    // Build the path to the local photograph.
    const imagePath =
        `${import.meta.env.BASE_URL}images/campus/${categoryInfo.image}`;

    // Fall back to the category illustration if an image fails.
    const [failedImage, setFailedImage] = useState(null);

    const showPhoto = failedImage !== imagePath;

    return (

        <article className="collection-card">

            {/* Photographic category header */}

            <div
                className={`collection-card-visual ${
                    showPhoto ? "collection-photo-visual" : ""
                }`}
                style={{
                    "--category-color": categoryInfo.color
                }}
            >

                {showPhoto ? (

                    <>

                        <img
                            className="collection-resource-photo"
                            src={imagePath}
                            alt=""
                            loading="lazy"
                            onError={() => setFailedImage(imagePath)}
                        />

                        <div
                            className="collection-photo-overlay"
                            aria-hidden="true"
                        />

                    </>

                ) : (

                    <>

                        <div
                            className="collection-card-orbit"
                            aria-hidden="true"
                        />

                        <Icon
                            className="collection-art-icon"
                            size={76}
                            strokeWidth={0.8}
                            aria-hidden="true"
                        />

                        <span
                            className="collection-background-letter"
                            aria-hidden="true"
                        >
                            {categoryInfo.label.charAt(0)}
                        </span>

                    </>

                )}

                {/* Category heading and favorite button */}

                <div className="collection-card-top">

                    <span className="collection-card-edition">
                        THE CAMPUS COLLECTION
                    </span>

                    <button
                        type="button"
                        className={`collection-heart ${
                            favorite
                                ? "collection-heart-active"
                                : ""
                        }`}
                        onClick={onToggleFavorite}
                        aria-label={
                            favorite
                                ? `Remove ${title} from favorites`
                                : `Add ${title} to favorites`
                        }
                        aria-pressed={favorite}
                    >

                        <Heart
                            size={20}
                            strokeWidth={1.5}
                            fill={favorite ? "currentColor" : "none"}
                        />

                    </button>

                </div>

                <span className="collection-art-label">
                    {categoryInfo.label}
                </span>

                {showPhoto && (
                    <span className="collection-photo-caption">
                        Illustrative photograph
                    </span>
                )}

            </div>

            {/* Resource information */}

            <div className="collection-card-body">

                <span className="collection-category">
                    {categoryInfo.label}
                </span>

                <h3>{title}</h3>

                <p className="collection-description">
                    {description}
                </p>

                <div className="collection-card-details">

                    <div>

                        <MapPin
                            size={16}
                            strokeWidth={1.6}
                        />

                        <span>{location}</span>

                    </div>

                    <div>

                        <Clock3
                            size={16}
                            strokeWidth={1.6}
                        />

                        <span>{openingHours}</span>

                    </div>

                </div>

                {/* Resource details button */}

                <button
                    type="button"
                    className="collection-card-action"
                    onClick={onClick}
                    aria-label={`View details about ${title}`}
                >

                    Discover details

                    <span>
                        <ArrowUpRight
                            size={18}
                            strokeWidth={1.5}
                        />
                    </span>

                </button>

            </div>

        </article>

    );
}

export default CampusInfoCard;
