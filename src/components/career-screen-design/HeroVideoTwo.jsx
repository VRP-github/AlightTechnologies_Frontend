import React, { useEffect, useRef, useState } from "react";
import VideoTwo from '../../assets/career_video_2.mp4';

export default function HeroVideoTwo({ poster, isActive = false }) {
    const ref = useRef(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        const playPromise = v.play();
        if (playPromise && typeof playPromise.then === 'function') {
            playPromise.catch(() => {
                // Autoplay blocked — keep muted attribute
            });
        }
    }, []);

    useEffect(() => {
        // schedule to avoid synchronous setState warnings
        let hideTimer, showTimer;
        if (isActive) {
            hideTimer = setTimeout(() => setMounted(false), 0);
            showTimer = setTimeout(() => setMounted(true), 30);
        } else {
            hideTimer = setTimeout(() => setMounted(false), 0);
        }
        return () => {
            clearTimeout(hideTimer);
            clearTimeout(showTimer);
        };
    }, [isActive]);

    return (
        <div className="relative w-full h-full overflow-hidden">
            <video
                ref={ref}
                src={VideoTwo}
                className="block w-full h-full object-cover pointer-events-none"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster={poster}
            />

            {/* Overlay content centered on the video */}
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-auto px-6">
                <div className="max-w-4xl text-center">
                    <h1 className={`text-white text-3xl sm:text-4xl md:text-6xl font-bold leading-tight drop-shadow-lg transition-all duration-700 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} delay-150`}>
                        Where Passion Meets Purpose
                        {/*<span className="block">AI, Data, &amp; Cloud Engineering</span>*/}
                    </h1>

                    <p className={`mt-4 text-white/90 text-base md:text-lg drop-shadow transition-all duration-700 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} delay-300`}>
                        Join our dynamic team and help shape the future with innovative solutions that make a real impact.
                    </p>

                    <div className={`mt-8 flex items-center justify-center gap-4 transition-all duration-700 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} delay-500`}>
                        <a
                            href="#services"
                            className="bg-white text-[#4E4FEB] font-semibold py-4 px-8 rounded-full shadow-lg text-sm md:text-base hover:bg-gray-100"
                            role="button"
                        >
                            Apply Now
                        </a>

                        {/*<a*/}
                        {/*    href="#contact"*/}
                        {/*    className="border border-white/60 text-white font-semibold py-4 px-6 rounded-full  hover:bg-white/5"*/}
                        {/*    role="button"*/}
                        {/*>*/}
                        {/*    CONTACT US*/}
                        {/*</a>*/}
                    </div>
                </div>
            </div>
        </div>
    );
}
