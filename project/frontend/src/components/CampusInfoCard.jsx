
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

// Give each category its own visual identity.
export const CAMPUS_CATEGORIES = {
    STUDY_SPACES: {
        label: "Study spaces",
        icon: BookOpen,
        color: "#183b30"
    },
    FOOD: {
        label: "Food & dining",
        icon: Utensils,
        color: "#705640"
    },
    TRANSPORT: {
        label: "Transport",
        icon: Bus,
        color: "#344d55"
    },
    ADMINISTRATION: {
        label: "Administration",
        icon: Landmark,
        color: "#263b35"
    },
    SPORT: {
        label: "Sport & fitness",
        icon: Dumbbell,
        color: "#405b43"
    },
    HEALTH: {
        label: "Health & wellbeing",
        icon: HeartPulse,
        color: "#65534c"
    },
    EVENTS: {
        label: "Events",
        icon: CalendarDays,
        color: "#51445e"
    },
    OTHER: {
        label: "Other resources",
        icon: Compass,
        color: "#34483f"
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

    return (
        <article className="collection-card">

            {/* Decorative category artwork */}
            <div
                className="collection-card-visual"
                style={{
                    "--category-color": categoryInfo.color
                }}
            >
                <div
                    className="collection-card-orbit"
                    aria-hidden="true"
                />

                <div className="collection-card-top">

                    <span className="collection-card-edition">
                        THE CAMPUS COLLECTION
                    </span>

                    <button
                        type="button"
                        className={`collection-heart ${
                            favorite ? "collection-heart-active" : ""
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

                <Icon
                    className="collection-art-icon"
                    size={76}
                    strokeWidth={0.8}
                    aria-hidden="true"
                />

                <span className="collection-art-label">
                    {categoryInfo.label}
                </span>

                <span
                    className="collection-background-letter"
                    aria-hidden="true"
                >
                    {categoryInfo.label.charAt(0)}
                </span>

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
                        <MapPin size={16} strokeWidth={1.6} />
                        <span>{location}</span>
                    </div>

                    <div>
                        <Clock3 size={16} strokeWidth={1.6} />
                        <span>{openingHours}</span>
                    </div>

                </div>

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
