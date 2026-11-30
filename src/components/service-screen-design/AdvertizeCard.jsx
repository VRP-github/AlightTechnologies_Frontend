import React from 'react';
import { useNavigate } from 'react-router-dom';

const AdvertiseCard = () => {
    const navigate = useNavigate();

    return (
        <div className="w-full min-h-screen flex items-center justify-center p-6 bg-black font-sans">

            {/* The Card Component */}
            <div className="relative w-full max-w-[1000px] bg-[#4F46E5] rounded-[3rem] p-12 md:p-20 flex flex-col items-center justify-center text-center gap-10 overflow-hidden shadow-2xl">

                {/* --- Background Pattern (Diagonal Grid) --- */}
                {/* I adjusted the color to rgba(255,255,255,0.1) so it looks good on the Blue card */}
                <div
                    className="absolute inset-0 z-0 pointer-events-none"
                    style={{
                        backgroundImage: `
                            linear-gradient(45deg, transparent 49%, rgba(255,255,255,0.1) 49%, rgba(255,255,255,0.1) 51%, transparent 51%),
                            linear-gradient(-45deg, transparent 49%, rgba(255,255,255,0.1) 49%, rgba(255,255,255,0.1) 51%, transparent 51%)
                        `,
                        backgroundSize: "40px 40px",
                        WebkitMaskImage: "radial-gradient(circle at center, black 40%, transparent 100%)",
                        maskImage: "radial-gradient(circle at center, black 40%, transparent 100%)",
                    }}
                />

                {/* --- Optional: Subtle Blobs behind the grid --- */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none z-0"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#6366F1] rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4 pointer-events-none opacity-70 z-0"></div>

                {/* --- Text Content --- */}
                <div className="space-y-6 max-w-3xl z-10 relative">
                    {/* UPDATED: Reduced size (text-2xl md:text-4xl lg:text-5xl) */}
                    <h2 className="text-2xl md:text-4xl lg:text-4xl font-bold text-white tracking-tight leading-[1.1]">
                        Transform Your Business Potential With Us
                    </h2>
                    
                    {/* UPDATED: Slightly reduced paragraph to match hierarchy (text-base md:text-lg) */}
                    <p className="text-blue-100 text-base md:text-lg leading-relaxed mx-auto">
                        Elevate your success with cutting-edge solutions—partner with us to unlock growth, efficiency, and unbeatable results.
                    </p>
                </div>

                {/* --- Button --- */}
                <div className="z-10 relative">
                    <button
                        type="button"
                        onClick={() => navigate('/contact')}
                        aria-label="Contact Us"
                        className="cursor-pointer bg-white text-[#4F46E5] font-bold text-lg py-4 px-10 rounded-full shadow-xl transition-transform hover:scale-105 active:scale-95"
                    >
                        Contact Us
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdvertiseCard;