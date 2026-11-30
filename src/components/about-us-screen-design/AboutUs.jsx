import React, { useLayoutEffect, useState, useEffect } from 'react';
import { motion as M } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import HomeAbout from "../../components/service-screen-design/HomeAbout.jsx";
import GlobalBranches from '../../components/service-screen-design/GlobalBranches.jsx';
import OurVision from '../../components/about-us-screen-design/OurVision.jsx';

const AboutUs = ({ theme }) => {
  const { hash } = useLocation();
  const [animationKey, setAnimationKey] = useState(0);
  const themeClass = "bg-black";

  // Animation interval for the hero section
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationKey(prev => prev + 1);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // --- SCROLL HANDLING LOGIC ---
  useLayoutEffect(() => {
    // 1. Disable default browser scroll restoration to prevent conflicts
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // 2. Check if there is a hash (e.g., #vision)
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      
      if (element) {
        setTimeout(() => {
          // 3. Calculate position manually to account for Fixed Header
          const headerOffset = 100; // Adjust this value if your navbar is taller/shorter
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      
          // 4. Smooth scroll to the calculated position
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }, 100); // Small delay ensures DOM is ready
      }
    } else {
      // 5. If no hash, just scroll to the very top
      window.scrollTo(0, 0);
    }
  }, [hash]); 
  // -----------------------------

  return (
    <div className={`${themeClass} relative min-h-dvh w-full flex flex-col text-white transition-colors duration-300 overflow-hidden`}>
        {/* Background Gradients */}
        <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-blue-600/10 dark:bg-blue-600/20 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 dark:bg-indigo-600/20 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10">

            {/* HERO / INTRODUCTION SECTION */}
            <section id="intro" className="relative py-20 min-h-[70vh] flex items-center overflow-hidden">
                <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
                    <div className="text-center lg:text-left">
                        <M.span
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                            className="inline-block mb-4 text-blue-600 dark:text-blue-400 font-bold tracking-widest uppercase text-sm"
                        >
                            Our Story
                        </M.span>
                        <M.h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 tracking-tight text-white leading-[1.1]">
                            Connectors of <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300">
                                Innovation & Technology
                            </span>
                        </M.h1>
                        <p className="text-lg md:text-xl max-w-xl mx-auto lg:mx-0 opacity-80 leading-relaxed mb-10 text-white/90">
                            Pioneering modernization programs with a customer-centric approach
                            to help businesses thrive in the digital age.
                        </p>
                    </div>

                    <div className="relative flex items-center justify-center h-[500px]">
                        <div key={animationKey} className="relative w-80 h-80">
                            <M.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: [0, 0.4, 0.2] }}
                                transition={{ delay: 3.5, duration: 2 }}
                                className="absolute inset-0 m-auto w-[120%] h-[120%] bg-blue-500/30 rounded-full blur-[100px] z-0"
                            />
                            <M.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 3.8, duration: 0.8 }}
                                className="absolute inset-0 m-auto w-[100%] h-[100%] bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl backdrop-blur-md flex flex-col items-center justify-center z-50 shadow-[0_0_80px_rgba(37,99,235,0.7)] border border-white/20"
                            >
                                <M.div animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }} transition={{ duration: 3, repeat: Infinity }} className="p-4 bg-white/10 rounded-full mb-4">
                                    <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                </M.div>
                                <h3 className="text-white font-black tracking-[0.4em] text-3xl uppercase drop-shadow-2xl">Solution</h3>
                                <p className="text-blue-100/60 text-xs mt-4 font-bold tracking-widest uppercase">Connected & Integrated</p>
                            </M.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* VISION SECTION */}
            <div id="vision">
                <OurVision theme={theme} />
            </div>

            {/* BRANCHES / CLIENTS SECTION */}
            <div id="offices">
                <GlobalBranches theme={theme} />
            </div>

            {/* TECH / ABOUT INFO SECTION */}
            <div id="who-we-are">
                <HomeAbout />
            </div>
        </div>
    </div>
  );
};

export default AboutUs;