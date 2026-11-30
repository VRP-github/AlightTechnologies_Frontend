import React, { useEffect, useRef } from "react";
import { motion as M, useMotionValue, useTransform, animate, useInView } from "motion/react";
import { useNavigate } from 'react-router-dom';
import BlurText from "../design/BlurText.jsx";

// === Helper Component for Counting Animation ===
const CountUp = ({ to, from = 0, duration = 2, className }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  const count = useMotionValue(from);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    if (inView) {
      animate(count, to, { duration, ease: "easeOut" });
    }
  }, [inView, to, from, duration, count]);

  return <M.span ref={ref} className={className}>{rounded}</M.span>;
};

export default function HomeAbout() {
  const navigate = useNavigate();

  return (
      // Ensure background is transparent so rings from ServiceScreen show through
      <section className="w-full bg-transparent py-12 md:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">

          {/* Modern Purple Card (Main Container) */}
          <div className="relative overflow-hidden rounded-[2.5rem] bg-[#4E4FEB] p-8 shadow-2xl md:p-12 lg:px-16 lg:py-16">

            {/* === GRID BACKGROUND === */}
            <div
                className="absolute inset-0 pointer-events-none opacity-10"
                style={{
                  backgroundImage: `
                linear-gradient(rgba(255, 255, 255, 0.5) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255, 255, 255, 0.5) 1px, transparent 1px)
              `,
                  backgroundSize: '40px 40px'
                }}
            />

            {/* Decorative subtle gradient for depth */}
            <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-black/10 blur-3xl pointer-events-none" />

            {/* === MAIN CONTENT === */}
            <div className="relative z-10 flex flex-col gap-12">

              {/* Top Section: Heading & Text */}
              <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">

                {/* Left Column: Heading */}
                <div className="flex flex-col justify-center">
                  <div className="mb-6 flex items-center gap-3">
                  <span className="flex h-8 items-center justify-center rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-md">
                    About Us
                  </span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {/* UPDATED: Reduced font sizes */}
                    <BlurText
                        text="Why Choose"
                        delay={150}
                        animateBy="words"
                        direction="top"
                        className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-white"
                    />
                    <BlurText
                        text="Strong Point?"
                        delay={200}
                        animateBy="words"
                        direction="top"
                        className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-white/90"
                    />
                  </div>
                </div>

                {/* Right Column: Description & Buttons */}
                <div className="flex flex-col justify-center gap-8 lg:pt-4">
                  <p className="text-lg leading-relaxed text-white/90 md:text-xl">
                    At Strong Point, we embrace people, process and technology
                    like no one else. We believe in developing a community of bright
                    minds, who will break the barriers of stagnancy in technology and
                    provide new outcomes that will open new frontiers of innovation.
                    Our exceptional services will connect you with technology like
                    never before!
                  </p>

                  <div className="flex flex-wrap gap-4">
                    {/* <button onClick={() => navigate('/about')} className="cursor-pointer rounded-full bg-white px-8 py-4 text-sm font-bold text-[#4E4FEB] shadow-lg transition-transform hover:scale-105 hover:bg-slate-50">
                      Learn More
                    </button> */}

                  </div>
                </div>
              </div>

              {/* === STATS SECTION (Inner White Card) === */}
              <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl md:p-10">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-8">

                  {/* Item 1: Clients */}
                  <div className="flex flex-col items-center text-center gap-3">
                    <svg className="w-10 h-10 text-[#4E4FEB]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <div>
                      <h3 className="flex items-center justify-center text-3xl font-bold text-[#4E4FEB] md:text-4xl">
                        <CountUp to={35} duration={2.5} />
                        <span>+</span>
                      </h3>
                      <p className="mt-1 text-sm font-bold uppercase tracking-wide text-slate-500">Clients</p>
                    </div>
                  </div>

                  {/* Item 2: Employees */}
                  <div className="flex flex-col items-center text-center gap-3">
                    <svg className="w-10 h-10 text-[#4E4FEB]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <div>
                      <h3 className="flex items-center justify-center text-3xl font-bold text-[#4E4FEB] md:text-4xl">
                        <CountUp to={125} duration={3} />
                        <span>+</span>
                      </h3>
                      <p className="mt-1 text-sm font-bold uppercase tracking-wide text-slate-500">Employees</p>
                    </div>
                  </div>

                  {/* Item 3: Locations (UPDATED SVG) */}
                  <div className="flex flex-col items-center text-center gap-3">
                    <svg className="w-10 h-10 text-[#4E4FEB]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <h3 className="flex items-center justify-center text-3xl font-bold text-[#4E4FEB] md:text-4xl">
                        <CountUp to={5} duration={2} />
                      </h3>
                      <p className="mt-1 text-sm font-bold uppercase tracking-wide text-slate-500">Global Locations</p>
                    </div>
                  </div>

                  {/* Item 4: Products */}
                  <div className="flex flex-col items-center text-center gap-3">
                    <svg className="w-10 h-10 text-[#4E4FEB]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                    </svg>
                    <div>
                      <h3 className="flex items-center justify-center text-3xl font-bold text-[#4E4FEB] md:text-4xl">
                        <CountUp to={25} duration={2.5} />
                        <span>+</span>
                      </h3>
                      <p className="mt-1 text-sm font-bold uppercase tracking-wide text-slate-500">Enterprise Transformation Engagements</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}