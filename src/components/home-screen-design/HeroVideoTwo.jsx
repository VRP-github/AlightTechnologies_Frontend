import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';
import VideoTwo from '../../assets/VideoTwo.mp4';

export default function HeroVideoTwo({ poster, isActive = false }) {
    const ref = useRef(null);
    const [mounted, setMounted] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const v = ref.current;
        if (!v) return;

        // Attempt to play video
        const playPromise = v.play();
        if (playPromise && typeof playPromise.then === 'function') {
            playPromise.catch(() => {
                // Autoplay blocked — keep muted attribute
            });
        }
    }, []);

    useEffect(() => {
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
            {/* Video Background - explicitly set to ignore clicks */}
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

            {/* Overlay Container
                1. pointer-events-none: Prevents this full-screen div from blocking clicks
                2. z-30: Sits above video
            */}
            <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none px-6">

                {/* Content Wrapper
                    1. pointer-events-auto: Re-enables clicking JUST for this box
                    2. z-50: Forces this specific box to be on top of EVERYTHING
                    3. relative: Required for z-index to work
                */}
                <div className="max-w-4xl text-center pointer-events-auto relative z-50 select-text">
                    <h1 className={`text-white text-3xl sm:text-4xl md:text-5xl font-bold leading-tight drop-shadow-lg transition-all duration-700 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} delay-150`}>
                        Powering Business Transformation with
                        <span className="block">AI, Data &amp; Cloud Engineering</span>
                    </h1>

                    <p className={`mt-4 text-white/90 text-base md:text-lg drop-shadow transition-all duration-700 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} delay-300`}>
                        Smarter Solutions. Faster. Seamless Execution.
                    </p>

                    <div className={`mt-8 flex items-center justify-center gap-4 transition-all duration-700 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} delay-500`}>
                        <button
                            type="button"
                            onClick={() => navigate('/services')}
                            className="bg-white text-[#4E4FEB] font-semibold py-4 px-8 rounded-full shadow-lg text-sm md:text-base hover:bg-gray-100 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/25 transition-transform transform hover:scale-[1.02]"
                        >
                            OUR SERVICES
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate('/contact')}
                            className="border border-white/60 text-white font-semibold py-4 px-6 rounded-full hover:bg-white/5 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/25"
                        >
                            CONTACT US
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}