import React, { useEffect, useMemo, useState } from "react";
import ServiceCards from "./ServiceCards.jsx";
import DangerBanner from "./Danger.jsx";

const NAV_HEIGHT_PX = 72;

export default function Hero() {
    const heroHeight = `calc(100dvh - ${NAV_HEIGHT_PX}px)`;
    const slides = useMemo(
        () => [
            { id: "services", node: <ServiceCards /> },
            // { id: "danger", node: <DangerBanner /> },
        ],
        []
    );

    const [active, setActive] = useState(0);
    // 1. New state to track if mouse is hovering
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        // 2. If paused, do not set the interval
        if (isPaused) return;

        const timer = setInterval(() => {
            setActive((i) => (i + 1) % slides.length);
        }, 6000);

        return () => clearInterval(timer);
    }, [slides.length, isPaused]);

    return (
        <section
            className="w-full overflow-hidden rounded-b-4xl bg-white text-slate-900 dark:bg-black dark:text-slate-100"
            style={{ height: heroHeight }}
        >
            <div
                className="relative flex h-full w-full flex-col px-0"
                // 4. Pause on hover, Resume on leave
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                <div className="h-full w-full">
                    {slides.map((slide, idx) => (
                        <div
                            key={slide.id}
                            className={`absolute inset-0 transition-opacity duration-700 ${
                                idx === active ? "opacity-100" : "opacity-0 pointer-events-none"
                            }`}
                        >
                            {slide.node}
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}