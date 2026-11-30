import React from 'react';

export default function Card({ title, subtitle, backgroundColors = ['#fff'], image = '', className = '' }) {
  const backgroundStyle = backgroundColors.length > 1 ? { background: `linear-gradient(135deg, ${backgroundColors.join(',')})` } : { background: backgroundColors[0] };

  return (
    <div
      // Fixed card height so every card matches; make it a group for hover effects; allow overflow for popping images
      className={`relative group rounded-2xl p-8 w-full sm:w-[460px] md:w-[560px] h-[360px] sm:h-[460px] md:h-[520px] transform transform-gpu transition-all duration-300 will-change-transform cursor-pointer ${className} hover:scale-110 hover:-translate-y-4 hover:shadow-2xl hover:z-50 overflow-visible`}
      style={backgroundStyle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.click(); }}
    >
      {/* Diagonal cross-grid background overlay (clipped by rounded corners) */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(45deg, transparent 49%, #e5e7eb 49%, #e5e7eb 51%, transparent 51%), linear-gradient(-45deg, transparent 49%, #e5e7eb 49%, #e5e7eb 51%, transparent 51%)`,
          backgroundSize: '40px 40px',
          WebkitMaskImage: "radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)",
          maskImage: "radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)",
          opacity: 0.12
        }}
      />

      <div className="relative z-10 h-full">
        {/* Ensure content leaves room for the absolute image by adding bottom padding */}
        <div className="flex flex-col h-full pb-28">
          <div>
            <h3 className="text-xl md:text-3xl font-bold text-white">{title}</h3>
            <p className="text-sm md:text-lg text-white/90 mt-2">{subtitle}</p>
          </div>

          {/* spacer to keep visual spacing when content is short */}
          <div className="flex-1" />
        </div>
      </div>

      {/* Absolute bottom-centered image so all cards' images sit on the same horizontal line */}
      {image ? (
        <div className="absolute left-1/2 bottom-6 -translate-x-1/2 z-20 pointer-events-none">
          <img
            src={image}
            alt={`${title} logo`}
            // Preserve 3D transform and pop on hover; subtle scale and lift
            className={`w-26 h-36 sm:w-434 sm:h-44 md:w-38 md:h-48  rounded-xl shadow-2xl transition-transform duration-500 ease-out transform-gpu will-change-transform pointer-events-none
              group-hover:translate-y-[-18px] group-hover:scale-110 group-hover:shadow-3xl
              group-hover:[transform:translateY(-18px)_translateZ(36px)_rotateX(-8deg)_rotateY(6deg)_scale(1.08)]`}
            style={{ transformStyle: 'preserve-3d' }}
          />
        </div>
      ) : null}
    </div>
  );
}
