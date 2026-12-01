
function CampusInfoCard({
    title,
    description,
    category,
    location,
    openingHours,
    onClick
}) {
    return (
        <article
            className="campus-card"
            onClick={onClick}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onClick();
                }
            }}
            tabIndex={0}
            role="button"
            aria-label={`View details about ${title}`}
        >
            <span className="campus-category">
                {category.replaceAll("_", " ")}
            </span>

            <h3>{title}</h3>

            <p>{description}</p>

            <div className="campus-details">
                <p>
                    <span aria-hidden="true">📍 </span>
                    {location}
                </p>

                <p>
                    <span aria-hidden="true">🕒 </span>
                    {openingHours}
                </p>
            </div>

            <span className="card-action">
                View details <span aria-hidden="true">→</span>
            </span>
        </article>
    );
}

export default CampusInfoCard;
