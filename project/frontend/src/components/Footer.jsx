
import {
    Landmark,
    ArrowUpRight,
    MapPin,
    ArrowUp
} from "lucide-react";

import "./Footer.css";

function Footer() {
    return (
        <footer className="cc-footer">

            <div className="cc-footer-main">

                <div className="cc-footer-identity">

                    <div className="cc-footer-emblem">
                        <Landmark size={27} strokeWidth={1.3} />
                    </div>

                    <span className="cc-footer-eyebrow">
                        A community without limits
                    </span>

                    <h2>
                        Knowledge grows
                        <em>when we share it.</em>
                    </h2>

                    <p>
                        A digital space for curious minds,
                        meaningful connections and a richer
                        university experience.
                    </p>

                </div>

                <div className="cc-footer-navigation">

                    <div className="cc-footer-column">
                        <h3>Explore</h3>

                        <a href="#home">Home</a>
                        <a href="#campus">Discover Campus</a>
                        <a href="#student-exchange">Skill Exchange</a>
                        <a href="#profile">My Profile</a>
                    </div>

                    <div className="cc-footer-column">
                        <h3>Our campus</h3>

                        <span className="cc-footer-location">
                            <MapPin size={15} />
                            Rabat, Morocco
                        </span>

                        <a
                            href="https://www.um6p.ma/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            UM6P
                            <ArrowUpRight size={14} />
                        </a>

                        <a href="#about">Our Vision</a>
                    </div>

                </div>

            </div>

            <div className="cc-footer-bottom">

                <span>
                    © {new Date().getFullYear()} CompusConnect
                </span>

                <span className="cc-footer-signature">
                    Made for students, by students.
                </span>

                <a
                    href="#home"
                    className="cc-footer-top"
                    aria-label="Return to the top"
                >
                    Back to top
                    <ArrowUp size={14} />
                </a>

            </div>
        <a
    href={`${import.meta.env.BASE_URL}images/campus/CREDITS.md`}
    target="_blank"
    rel="noopener noreferrer"
    style={{
        display: "block",
        textAlign: "center",
        padding: "12px",
        color: "#c6a66b",
        fontSize: "11px"
    }}
>
    Photography credits
</a>
        </footer>
    );
}

export default Footer;
