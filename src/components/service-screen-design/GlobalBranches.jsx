import React from 'react';
import { motion as Motion } from 'framer-motion';
import BlurText from "../design/BlurText.jsx";

// Reusable animated "Hotspot" component with Dynamic Alignment
// Removed 'isDark' prop and hardcoded dark styles
const MapMarker = ({ top, left, country, cities, delay, align = 'right' }) => {

    // Hardcoded Dark Mode Styles
    const labelBg = "bg-slate-900/90 border-slate-800 text-slate-100";
    const cityColor = "text-slate-300";
    const lineColor = "bg-slate-400";

    // Alignment Logic
    let containerClasses;
    let lineClasses;
    let flexDirection;

    switch (align) {
        case 'left':
            containerClasses = "right-4 top-1/2 -translate-y-1/2 origin-right";
            lineClasses = "w-8 h-[1px]";
            flexDirection = "flex-row-reverse"; // Box <--- Dot
            break;
        case 'bottom':
            containerClasses = "top-4 left-1/2 -translate-x-1/2 origin-top";
            lineClasses = "h-8 w-[1px]";
            flexDirection = "flex-col"; // Dot | Box
            break;
        case 'top':
            containerClasses = "bottom-4 left-1/2 -translate-x-1/2 origin-bottom";
            lineClasses = "h-8 w-[1px]";
            flexDirection = "flex-col-reverse"; // Box | Dot
            break;
        case 'right':
        default:
            containerClasses = "left-4 top-1/2 -translate-y-1/2 origin-left";
            lineClasses = "w-8 h-[1px]";
            flexDirection = "flex-row"; // Dot ---> Box
            break;
    }

    return (
        <div
            className="absolute z-10"
            style={{ top: top, left: left }}
        >
            <div className="relative flex items-center justify-center">
                {/* 1. The Pulsing Radar Effect */}
                <Motion.div
                    animate={{ scale: [1, 2, 2], opacity: [1, 0.5, 0] }}
                    transition={{
                        duration: 2,
                        ease: "easeInOut",
                        repeat: Infinity,
                        delay: delay
                    }}
                    className="absolute w-6 h-6 bg-blue-400 rounded-full opacity-75"
                />

                {/* 2. The Solid Center Dot */}
                <Motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ delay: delay, duration: 0.5 }}
                    className="relative w-3 h-3 bg-blue-600 rounded-full border-2 border-white z-10 shadow-md cursor-pointer hover:scale-125 transition-transform"
                />

                {/* 3. The Connecting Line & Label */}
                <Motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: delay + 0.5, duration: 0.4 }}
                    className={`absolute flex items-center ${flexDirection} ${containerClasses} pointer-events-none z-20`}
                >
                    {/* Decorative Line */}
                    <div className={`${lineClasses} ${lineColor} shrink-0 opacity-60`} />

                    {/* Text Content */}
                    <div className={`whitespace-nowrap backdrop-blur-md p-2 rounded border shadow-sm ${labelBg} mx-1 my-1`}>
                        <h4 className="font-bold text-xs uppercase tracking-wider">{country}</h4>
                        {cities && (
                            <p className={`text-[10px] font-medium leading-tight mt-1 ${cityColor}`}>
                                {cities.map((city, i) => (
                                    <span key={i} className="block">{city}</span>
                                ))}
                            </p>
                        )}
                    </div>
                </Motion.div>
            </div>
        </div>
    );
};

// Removed 'theme' prop
const GlobalBranches = ({ fullWidth = false }) => {

    // Hardcoded Dark Mode Colors (removed tagBg/tagColor variables to avoid ESLint no-undef)
    const headingColor = "text-white";
    const bodyColor = "text-slate-300";

    // Hardcoded Map Image Logic
    const mapSrc = "https://upload.wikimedia.org/wikipedia/commons/8/80/World_map_-_low_resolution.svg";
    const mapFilter = "grayscale(0.2)";

    // LOCATIONS CONFIGURATION
    const locations = [
        {
            country: "Canada",
            cities: ["Calgary, AB"],
            top: "16%",
            left: "21%",
            delay: 0,
            align: "right"
        },
        {
            country: "USA",
            cities: ["Chicago, IL"],
            top: "29%",
            left: "19%",
            delay: 0.2,
            align: "bottom"
        },
        {
            country: "United Kingdom",
            cities: ["London"],
            top: "21%",
            left: "46%",
            delay: 0.4,
            align: "right"
        },
        {
            country: "India",
            cities: ["Mumbai, MH"],
            top: "38%",
            left: "69%",
            delay: 0.6,
            align: "bottom"
        },
        {
            country: "UAE",
            cities: ["Dubai"],
            top: "36%",
            left: "63%",
            delay: 0.8,
            align: "left"
        }
    ];

    const containerClass = fullWidth
        ? "w-full px-4 sm:px-6 lg:px-8"
        : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

    return (
        <section className="py-20 bg-transparent overflow-hidden">
            <div className={containerClass}>
                <div className="flex flex-col lg:flex-row items-center gap-12">

                    {/* --- Left Column: Text Content --- */}
                    <Motion.div
                        className="lg:w-1/6 text-center lg:text-left space-y-6"
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                    >
                        <span className="inline-flex h-8 items-center justify-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest backdrop-blur-md mb-6 bg-white/10 text-white">
                                Our Offices
                        </span>

                        {/* UPDATED: Reduced font size (text-2xl md:text-4xl lg:text-5xl) */}
                        <BlurText
                            text="Global Branches"
                            delay={0}
                            animateBy="words"
                            direction="top"
                            className={`text-3xl sm:text-4xl md:text-5xl font-bold leading-tight ${headingColor}`}
                        />

                        <p className={`text-lg leading-relaxed ${bodyColor}`}>
                            Dedicated solutions with diverse expertise and unwavering
                            dedication in dynamic global markets.
                        </p>
                    </Motion.div>

                    {/* --- Right Column: The Animated Map --- */}
                    <Motion.div
                        className="lg:w-5/6 w-full relative"
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                    >
                        {/* Map Container - Hardcoded to Slate-800 bg and shadow */}
                        <div className="aspect-[2.2/1] w-full relative bg-slate-800 rounded-xl overflow-hidden shadow-[0_25px_60px_-30px_rgba(0,0,0,0.65)]">
                            {/* Anchor target for "Locate Us" link */}
                            <a id="locate" aria-hidden="true" className="pointer-events-none absolute -top-8" />
                            {/* The Base Map Image */}
                            <img
                                src={mapSrc}
                                alt="World Map"
                                className="w-full h-full object-cover opacity-40"
                                style={{ filter: mapFilter }}
                            />

                            {/* Render the Markers */}
                            {locations.map((loc, index) => (
                                <MapMarker
                                    key={index}
                                    {...loc}
                                />
                            ))}

                        </div>
                    </Motion.div>

                </div>
            </div>
        </section>
    );
};

export default GlobalBranches;