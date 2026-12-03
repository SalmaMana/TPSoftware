
import { useState, useEffect } from "react";
import {
    Landmark,
    Menu,
    X,
    ArrowUpRight,
    UserRound
} from "lucide-react";

import "./Navbar.css";

const links = [
    { id: "home", label: "Home" },
    { id: "campus", label: "Discover Campus" },
    { id: "student-exchange", label: "Skill Exchange" },
    { id: "about", label: "Our Vision" },
    { id: "profile", label: "My Profile" }
];

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState("home");

    // Highlight the section currently visible on screen.
    useEffect(() => {
        function handleScroll() {
            const scrollPosition = window.scrollY + 160;

            let currentSection = "home";
            let closestTop = -Infinity;

            for (const link of links) {
                const section = document.getElementById(link.id);

                if (!section) continue;

                const sectionTop =
                    section.getBoundingClientRect().top
                    + window.scrollY;

                if (
                    sectionTop <= scrollPosition &&
                    sectionTop >= closestTop
                ) {
                    currentSection = link.id;
                    closestTop = sectionTop;
                }
            }

            setActiveSection(currentSection);
        }

        window.addEventListener("scroll", handleScroll, {
            passive: true
        });

        window.addEventListener("resize", handleScroll);

        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, []);

    function handleLinkClick(sectionId) {
        setMenuOpen(false);
        setActiveSection(sectionId);
    }

    // Close mobile navigation with Escape.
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
                <span className="navbar-brand-icon">
                    <Landmark size={25} strokeWidth={1.4} />
                </span>

                <span className="navbar-brand-text">
                    <span className="navbar-wordmark">
                        CompusConnect<span>.</span>
                    </span>

                    <span className="navbar-brand-caption">
                        UM6P — RABAT
                    </span>
                </span>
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
                onClick={() => setMenuOpen(previous => !previous)}
            >
                {menuOpen
                    ? <X size={25} strokeWidth={1.6} />
                    : <Menu size={25} strokeWidth={1.6} />
                }
            </button>

            <nav
                id="main-navigation"
                className={`navbar-links ${
                    menuOpen ? "navbar-links-open" : ""
                }`}
                aria-label="Main navigation"
            >
                {links.map(link => (
                    <a
                        key={link.id}
                        href={`#${link.id}`}
                        className={[
                            "navbar-link",
                            activeSection === link.id
                                ? "navbar-link-active"
                                : "",
                            link.id === "profile"
                                ? "navbar-profile-link"
                                : ""
                        ].filter(Boolean).join(" ")}
                        aria-current={
                            activeSection === link.id
                                ? "location"
                                : undefined
                        }
                        onClick={() => handleLinkClick(link.id)}
                    >
                        {link.id === "profile" && (
                            <UserRound
                                size={16}
                                strokeWidth={1.7}
                            />
                        )}

                        {link.label}

                        {link.id === "profile" && (
                            <ArrowUpRight
                                size={15}
                                strokeWidth={1.7}
                            />
                        )}
                    </a>
                ))}
            </nav>
        </header>
    );
}

export default Navbar;
