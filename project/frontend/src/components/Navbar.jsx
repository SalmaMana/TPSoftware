
import { useState, useEffect } from "react";
import "./Navbar.css";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState("home");

    const links = [
        { id: "home", label: "Home" },
        { id: "campus", label: "Campus" },
        { id: "student-exchange", label: "Skill Exchange" },
        { id: "about", label: "About" },
        { id: "profile", label: "My Profile" }
    ];

    // Detect the section closest to the top navigation area.
    useEffect(() => {
        function handleScroll() {
            const scrollPosition = window.scrollY + 160;
            let currentSection = "home";

            for (const link of links) {
                const section = document.getElementById(link.id);

                if (section && section.offsetTop <= scrollPosition) {
                    currentSection = link.id;
                }
            }

            // Highlight the last section when reaching the bottom.
            const isAtBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 5;

            if (isAtBottom) {
                currentSection = "profile";
            }

            setActiveSection(currentSection);
        }

        window.addEventListener("scroll", handleScroll);
        window.addEventListener("resize", handleScroll);

        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, []);

    // Close the mobile menu after selecting a link.
    function handleLinkClick(sectionId) {
        setMenuOpen(false);
        setActiveSection(sectionId);
    }

    // Close the menu when the Escape key is pressed.
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <header className="navbar">
            <a
                href="#home"
                className="navbar-brand"
                onClick={() => handleLinkClick("home")}
            >
                <span className="navbar-brand-icon">C</span>
                <span>CompusConnect</span>
            </a>

            <button
                type="button"
                className="navbar-toggle"
                aria-label={
                    menuOpen
                        ? "Close navigation menu"
                        : "Open navigation menu"
                }
                aria-expanded={menuOpen}
                aria-controls="main-navigation"
                onClick={() => setMenuOpen((previous) => !previous)}
            >
                {menuOpen ? "✕" : "☰"}
            </button>

            <nav
                id="main-navigation"
                className={`navbar-links ${
                    menuOpen ? "navbar-links-open" : ""
                }`}
                aria-label="Main navigation"
            >
                {links.map((link) => (
                    <a
                        key={link.id}
                        href={`#${link.id}`}
                        className={
                            activeSection === link.id
                                ? "navbar-link navbar-link-active"
                                : "navbar-link"
                        }
                        aria-current={
                            activeSection === link.id ? "location" : undefined
                        }
                        onClick={() => handleLinkClick(link.id)}
                    >
                        {link.label}
                    </a>
                ))}
            </nav>
        </header>
    );
}

export default Navbar;
