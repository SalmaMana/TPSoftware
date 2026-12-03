
import { motion, useReducedMotion } from "motion/react";

import {
    ArrowUpRight,
    ArrowDown,
    Compass,
    Handshake,
    UsersRound,
    MapPin
} from "lucide-react";

import "./PremiumHero.css";

const features = [
    {
        number: "01",
        icon: Compass,
        title: "Discover.",
        description:
            "Explore the spaces and resources that make your campus unique.",
        target: "#campus"
    },
    {
        number: "02",
        icon: Handshake,
        title: "Exchange.",
        description:
            "Share what you know. Learn what you love.",
        target: "#student-exchange"
    },
    {
        number: "03",
        icon: UsersRound,
        title: "Belong.",
        description:
            "Build meaningful connections beyond the classroom.",
        target: "#profile"
    }
];

function PremiumHero() {

    const reduceMotion = useReducedMotion();

    const entrance = {
        hidden: {
            opacity: 0,
            y: reduceMotion ? 0 : 20
        },
        visible: {
            opacity: 1,
            y: 0
        }
    };

    return (
        <section id="home" className="premium-home">

            <div className="premium-hero">

                {/* Editorial introduction */}
                <motion.div
                    className="premium-hero-intro"
                    initial="hidden"
                    animate="visible"
                    transition={{
                        staggerChildren: reduceMotion ? 0 : 0.12
                    }}
                >

                    <motion.div
                        className="premium-hero-eyebrow"
                        variants={entrance}
                    >
                        <span className="premium-gold-line" />

                        UM6P RABAT — THE DIGITAL CAMPUS EXPERIENCE
                    </motion.div>

                    <motion.div
                        className="premium-hero-heading"
                        variants={entrance}
                    >

                        <div className="premium-hero-title">

                            <h1>
                                CompusConnect<span>.</span>
                            </h1>

                            <p>
                                Where knowledge meets possibility.
                            </p>

                        </div>

                        <div className="premium-hero-description">

                            <p>
                                A space to discover, exchange and
                                grow together. Created for the curious
                                minds of UM6P Rabat.
                            </p>

                            <a
                                href="#student-exchange"
                                className="premium-editorial-link"
                            >
                                Explore the community
                                <ArrowUpRight size={17} />
                            </a>

                        </div>

                    </motion.div>

                </motion.div>

                {/* Panoramic campus photograph */}
                <motion.figure
                    className="premium-campus-figure"
                    initial={{
                        opacity: 0,
                        y: reduceMotion ? 0 : 20
                    }}
                    animate={{
                        opacity: 1,
                        y: 0
                    }}
                    transition={{
                        duration: reduceMotion ? 0 : 0.85,
                        delay: reduceMotion ? 0 : 0.2
                    }}
                >

                    <div className="premium-campus-frame">

                        <img
                            src={
                                `${import.meta.env.BASE_URL}images/campus/hero.png`
                            }
                            alt="The central architectural canopy at UM6P Rabat campus"
                            fetchPriority="high"
                        />

                        <div
                            className="premium-campus-shade"
                            aria-hidden="true"
                        />

                        <div className="premium-campus-label">

                            <MapPin size={15} strokeWidth={1.5} />

                            <span>RABAT, MOROCCO</span>

                        </div>

                        <div className="premium-campus-caption">

                            <span>
                                THE CAMPUS COLLECTION — 01
                            </span>

                            <h2>
                                More than a campus.
                                <em>A place to belong.</em>
                            </h2>

                        </div>

                        <a
                            href="#campus"
                            className="premium-scroll-circle"
                            aria-label="Discover your campus"
                        >
                            <ArrowDown size={22} strokeWidth={1.4} />
                        </a>

                    </div>

                    <figcaption className="premium-image-footer">

                        <span>
                            Mohammed VI Polytechnic University
                        </span>

                        <a
                            href="https://commons.wikimedia.org/wiki/File:Rabat_UM6P_Canopy.jpg"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Photography: Boubloub · CC0
                        </a>

                    </figcaption>

                </motion.figure>

                {/* Main calls to action */}
                <div className="premium-hero-actions">

                    <a
                        href="#campus"
                        className="premium-primary-button"
                    >
                        Discover your campus
                        <ArrowUpRight size={19} strokeWidth={1.6} />
                    </a>

                    <a
                        href="#student-exchange"
                        className="premium-secondary-button"
                    >
                        Explore the exchange
                        <ArrowUpRight size={17} strokeWidth={1.6} />
                    </a>

                </div>

            </div>

            {/* Three pillars of the platform */}
            <div className="premium-pillars">

                {features.map(feature => {

                    const Icon = feature.icon;

                    return (
                        <a
                            key={feature.number}
                            href={feature.target}
                            className="premium-pillar"
                        >

                            <div className="premium-pillar-top">

                                <span>{feature.number} /</span>

                                <ArrowUpRight
                                    size={20}
                                    strokeWidth={1.5}
                                />

                            </div>

                            <Icon
                                className="premium-pillar-icon"
                                size={34}
                                strokeWidth={1.3}
                            />

                            <h2>{feature.title}</h2>

                            <p>{feature.description}</p>

                        </a>
                    );

                })}

            </div>

        </section>
    );
}

export default PremiumHero;
