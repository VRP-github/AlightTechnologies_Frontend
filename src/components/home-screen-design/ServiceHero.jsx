import React, { useEffect, useMemo, useState } from "react";
import HeroVideoOne from "./HeroVideoOne.jsx";
import HeroVideoTwo from "./HeroVideoTwo.jsx";

export default function ServiceHero() {
    const heroHeight = `min(100dvh, 680px)`;
    const slides = useMemo(
        () => [
            { id: "video2", Component: HeroVideoTwo, poster: "/src/assets/4-small.png" },
            { id: "video1", Component: HeroVideoOne, poster: "/src/assets/4-small.png" },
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
                {/* Slide Container */}
                <div className="h-full w-full relative">
                    {slides.map((slide, idx) => (
                        <div
                            key={slide.id}
                            /* KEY FIX HERE:
                               1. Active slide gets 'z-10' and 'pointer-events-auto'
                               2. Inactive slide gets 'z-0' and 'pointer-events-none'
                            */
                            className={`absolute inset-0 transition-opacity duration-700 ${
                                idx === active
                                    ? "opacity-100 z-10 pointer-events-auto"
                                    : "opacity-0 z-0 pointer-events-none"
                            }`}
                        >
                            <slide.Component poster={slide.poster} isActive={idx === active} />
                        </div>
                    ))}
                </div>

                {/* Navigation Dots - z-20 keeps them above the slides (z-10) */}
                <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-full bg-black/50 px-3 py-2 backdrop-blur pointer-events-auto">
                    {slides.map((slide, idx) => (
                        <button
                            key={slide.id}
                            onClick={() => setActive(idx)}
                            className={`h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                                idx === active ? "bg-white w-6" : "bg-white/60 hover:bg-white/90"
                            }`}
                            aria-label={`Go to slide ${idx + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}