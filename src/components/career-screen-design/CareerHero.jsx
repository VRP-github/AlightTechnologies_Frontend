import React, { useEffect, useMemo, useState } from "react";
import HeroVideoOne from "./HeroVideoOne.jsx";
// import HeroVideoTwo from "./HeroVideoTwo.jsx";

export default function CareerHero() {
    // Responsive hero height: fill viewport on small screens, cap at 680px on large screens
    const heroHeight = `min(100dvh, 680px)`;
    const slides = useMemo(
        () => [
            { id: "video1", Component: HeroVideoOne, poster: "/src/assets/4-small.png" },
            // { id: "video2", Component: HeroVideoTwo, poster: "/src/assets/4-small.png" },
        ],
        []
    );

    const [active, setActive] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;

        const timer = setInterval(() => {
            setActive((i) => (i + 1) % slides.length);
        }, 6000);

        return () => clearInterval(timer);
    }, [slides.length, isPaused]);

    return (
        <section
            className="relative z-10 w-full overflow-hidden rounded-b-4xl bg-transparent text-slate-900 dark:text-slate-100"
            style={{ height: heroHeight }}
        >
            <div
                className="relative flex h-full w-full flex-col px-0"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                <div className="h-full w-full">
                    {slides.map((slide, idx) => (
                        <div
                            key={slide.id}
                            className={`absolute inset-0 transition-opacity duration-700 ${
                                idx === active ? "opacity-100 z-0" : "opacity-0 pointer-events-none"
                            }`}
                        >
                            {/* Render the component and pass isActive so it can replay its entrance animation */}
                            <slide.Component poster={slide.poster} isActive={idx === active} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
