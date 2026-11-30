import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';
import VideoOne from '../../assets/VideoOne.mp4';

export default function HeroVideoOne({ poster, isActive = false }) {
    const ref = useRef(null);
    const [mounted, setMounted] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        const playPromise = v.play();
        if (playPromise && typeof playPromise.then === 'function') {
            playPromise.catch(() => {
                // Autoplay blocked — user gesture may be required
            });
        }
    }, []);

    // Trigger entrance animation on mount and whenever isActive becomes true
    useEffect(() => {
        // schedule state changes to avoid synchronous setState in effect (ESLint rule)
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
                src={VideoOne}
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
                    <h1 className={`text-white text-3xl sm:text-4xl md:text-5xl font-bold leading-tight drop-shadow-xl motion-safe:transition-all motion-safe:duration-1000 motion-safe:ease-out motion-reduce:transition-none ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} motion-reduce:opacity-100 delay-300`} style={{ textShadow: '0 8px 24px rgba(0,0,0,0.65)' }}>
                        Empowering Digital Transformation Through Collaboration and Innovations
                        {/*<span className="block">AI, Data, &amp; Cloud Engineering</span>*/}
                    </h1>

                    <p className={`mt-4 text-white/90 text-base md:text-lg drop-shadow motion-safe:transition-all motion-safe:duration-1000 motion-safe:ease-out motion-reduce:transition-none ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} motion-reduce:opacity-100 delay-500`} style={{ textShadow: '0 6px 18px rgba(0,0,0,0.55)' }}>
                        Building the future of business through technology is what drives us. Whether you're building complex cloud architecture or specialized IT solutions, Strong Point is your partner in turning ambitious goals into tangible reality.
                    </p>

                    <div className={`mt-8 flex items-center justify-center gap-4 motion-safe:transition-all motion-safe:duration-1000 motion-safe:ease-out motion-reduce:transition-none ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} motion-reduce:opacity-100 delay-700`}>
                        <button
                            type="button"
                            onClick={() => navigate('/contact')}
                            title="Click to get in touch"
                            aria-label="Get in touch"
                            className="bg-white text-[#4E4FEB] font-semibold py-4 px-8 rounded-full shadow-lg text-sm md:text-base hover:bg-gray-100 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/25 transition-transform transform hover:scale-[1.02]"
                        >
                            GET IN TOUCH
                        </button>

                    </div>
                </div>
            </div>
        </div>
    );
}
