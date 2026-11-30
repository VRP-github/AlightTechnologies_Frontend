import React, { useState, useEffect, useRef } from 'react';
import CareerHero from "./components/career-screen-design/CareerHero.jsx"
import BlurText from "./components/design/BlurText.jsx";

// --- IMPORT THE NEW COMPONENT HERE ---
import JobPortal from "./components/career-screen-design/JobPortal.jsx";

// Import your images
import ValueOne from "./assets/card_screen_one.jpg";
import ValueTwo from './assets/card_screen_two.jpg';
import ValueThree from './assets/card_screen_three.jpg';
import ValueFour from './assets/card_screen_four.jpg';


const ValuesCardSlideshow = ({ data }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const timeoutRef = useRef(null);

  const resetTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const changeSlide = (newIndex) => {
    if (newIndex === currentIndex) return;
    resetTimeout();
    setFade(false);
    setTimeout(() => {
      setCurrentIndex(newIndex);
      setFade(true);
    }, 300);
  };

  const handlePrev = () => {
    const newIndex = currentIndex === 0 ? data.length - 1 : currentIndex - 1;
    changeSlide(newIndex);
  };

  const handleNext = () => {
    const newIndex = (currentIndex + 1) % data.length;
    changeSlide(newIndex);
  };

  useEffect(() => {
    resetTimeout();
    timeoutRef.current = setTimeout(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
        setFade(true);
      }, 5000);
    }, 5000);
    return () => resetTimeout();
  }, [currentIndex, data.length]);

  const currentSlide = data[currentIndex];

  return (
      <div className="w-full max-w-6xl mx-auto px-4 mt-10 mb-20 relative group">

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-8">
          {data.map((item, idx) => (
              <button
                  key={idx}
                  onClick={() => changeSlide(idx)}
                  className={`
                    px-4 py-2 md:px-6 md:py-3 rounded-full text-xs md:text-base font-bold transition-all duration-300 border
                    ${currentIndex === idx
                      /* ACTIVE STATE: White background, Custom Blue Text (#4E4FEB), White Border */
                      ? 'bg-white text-[#4E4FEB] border-white shadow-lg scale-105'
                      /* INACTIVE STATE: Transparent background, Grey Text, Dark Grey Border */
                      : 'bg-transparent text-gray-400 border-gray-800 hover:border-gray-500 hover:text-gray-200'
                    }
                  `}
              >
                {item.tabLabel}
              </button>
          ))}
        </div>

        <div className="relative">
          {/* Previous Button */}
          <button
              onClick={handlePrev}
              className="absolute left-2 md:-left-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-slate-800/80 backdrop-blur-sm border border-slate-600 shadow-lg text-white hover:bg-white hover:text-[#4E4FEB] transition-all duration-300 hover:scale-110 flex items-center justify-center group-hover:opacity-100 md:opacity-0 md:group-hover:opacity-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"></path></svg>
          </button>

          {/* Next Button */}
          <button
              onClick={handleNext}
              className="absolute right-2 md:-right-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-slate-800/80 backdrop-blur-sm border border-slate-600 shadow-lg text-white hover:bg-white hover:text-[#4E4FEB] transition-all duration-300 hover:scale-110 flex items-center justify-center group-hover:opacity-100 md:opacity-0 md:group-hover:opacity-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
          </button>

          {/* Card Container */}
          <div className={`relative flex flex-col items-center bg-[#4E4FEB] p-8 border border-slate-700 rounded-2xl shadow-xl md:flex-row md:min-h-96 overflow-hidden transition-opacity duration-300 ease-in-out ${fade ? 'opacity-100' : 'opacity-0'}`}>

            {/* Background Pattern */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-20"
                 style={{
                   backgroundImage: `linear-gradient(to right, #e7e5e4 1px, transparent 1px), linear-gradient(to bottom, #e7e5e4 1px, transparent 1px)`,
                   backgroundSize: "20px 20px",
                   maskImage: `repeating-linear-gradient(to right, black 0px, black 3px, transparent 3px, transparent 8px), repeating-linear-gradient(to bottom, black 0px, black 3px, transparent 3px, transparent 8px), radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)`,
                   WebkitMaskImage: `repeating-linear-gradient(to right, black 0px, black 3px, transparent 3px, transparent 8px), repeating-linear-gradient(to bottom, black 0px, black 3px, transparent 3px, transparent 8px), radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)`,
                   maskComposite: "intersect",
                   WebkitMaskComposite: "source-in",
                 }}
            />

            {/* Image */}
            <div className="w-full md:w-1/2 shrink-0 relative z-10">
              <img className="object-cover w-full h-80 md:h-full rounded-xl shadow-md transform transition-transform duration-500 hover:scale-[1.02]" src={currentSlide.image} alt={currentSlide.title} />
            </div>

            {/* Text Content */}
            <div className="flex flex-col justify-center w-full mt-6 md:mt-0 md:pl-8 relative z-10">
              <h5 className="mb-4 text-3xl md:text-4xl font-bold tracking-tight text-white">{currentSlide.title}</h5>
              <p className="mb-6 text-lg text-slate-100 leading-relaxed">{currentSlide.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Pagination Dots */}
        <div className="flex justify-center mt-8 space-x-3">
          {data.map((_, idx) => (
              <button
                  key={idx}
                  onClick={() => changeSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ease-out ${currentIndex === idx ? 'w-8 bg-white' : 'w-2 bg-gray-600 hover:bg-gray-400'}`}
              />
          ))}
        </div>
      </div>
  );
};

// --- Main Career Screen ---
const CareerScreen = () => {

  const valuesData = [
    { tabLabel: 'Innovation', title: 'User-Centric Innovation', subtitle: 'We build with the end-user in mind, ensuring that complex AI solutions translate into intuitive and impactful experiences.', image: ValueOne },
    { tabLabel: 'Collaboration', title: 'Radical Empathy & Collaboration', subtitle: 'We believe the best technology is born from a clash of diverse perspectives. By practicing radical empathy, we turn a deep understanding of our teammates’ needs into a foundation for world-class innovation.', image: ValueTwo },
    { tabLabel: 'Accountability', title: 'End-to-End Accountability', subtitle: 'From data preprocessing to model deployment, we take full responsibility for the performance, ethics and reliability of our code.', image: ValueThree },
    { tabLabel: 'Growth', title: 'Precision & Iterative Growth', subtitle: 'We are committed to technical rigor, constantly refining models and staying at the forefront of AI research to deliver high-standard results.', image: ValueFour }
  ];

  return (
      <main className="w-full bg-transparent min-h-screen pb-20">
        <CareerHero />

        {/* Values Slideshow */}
        <div className="w-full bg-transparent">
          <div className="mt-24 flex items-center justify-center">
             {/* UPDATED: Reduced font size (text-2xl md:text-4xl lg:text-5xl) */}
            <BlurText 
                text="Our Values" 
                className="text-3xl sm:text-4xl md:text-5xl font-bold mx-auto mb-6"
            />
          </div>
          <ValuesCardSlideshow data={valuesData} />
        </div>

        {/* Job Portal - Forcing Dark Mode */}
        <JobPortal theme="dark" />

      </main>
  );
};

export default CareerScreen;