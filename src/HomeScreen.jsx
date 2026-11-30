import React, { useState, useEffect, useRef } from 'react';
import ServiceHero from './components/home-screen-design/ServiceHero.jsx';
import BlurText from './components/design/BlurText.jsx';
import BOLD from "./assets/bold.png";
import Customer from "./assets/customer.png";
import Team from "./assets/team.png";
import AI from "./assets/AI.png";
import Fortune from "./assets/Fortune.png";
import Global from "./assets/global.png";
import Framework from "./assets/framework.png";
import Expert from "./assets/expert.png";


const SERVICES = [
    {
        id: 1,
        title: 'Professional Services',
        desc: 'Expert guidance, implementation and managed services.',
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop',
        benefits: [ '24/7 dedicated support teams', 'Strategic roadmap consulting', 'End-to-end project management' ]
    },
    {
        id: 2,
        title: 'App Modernization',
        desc: 'Rewrite, replatform or refactor apps for the cloud era.',
        image: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?q=80&w=600&auto=format&fit=crop',
        benefits: [ 'Shift to microservices architecture', 'Containerization (Docker/K8s)', 'Improved CI/CD deployment speeds' ]
    },
    {
        id: 3,
        title: 'Cloud Migration',
        desc: 'Move to cloud with confidence — reduced downtime and lower cost.',
        image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop',
        benefits: [ 'Zero downtime transition strategies', '50% reduction in infrastructure costs', 'Auto-scalable cloud architecture' ]
    },
    {
        id: 4,
        title: 'Enterprise Data Modernization',
        desc: 'Modernize your data platform for speed, security and scale.',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&auto=format&fit=crop',
        benefits: [ '40% faster query speeds', 'Real-time analytics pipelines', 'Enhanced data security & governance' ]
    },

];

const TESTIMONIALS = [
    {
        quote: "Strong Point's ability to quickly onboard a team of full stack engineers for the digital product related to our brokerage division helped improve time to market.",
        author: "- A Transportation & Logistics client",
        // role: "PM, Hourglass",
        //avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    {
        quote: "Strong Point's deep expertise with enterprise data asset modernization helped us consolidate and migrate 14 Data Warehouse to a cloud data platform built on AWS data services stack.",
        author: "- An Educational Services client",
        //role: "Data Engineer, Sisyphus",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80"
    },
    {
        quote: "Strong Point's modern approach to staff augmentation cuts hiring time by 75%. We are able to onboard 1 of the 2 candidates we interview from Strong Point.",
        author: "- A Pet Care client",
        //role: "Project Manager, Warpspeed",
        avatar: "https://unsplash.com/photos/an-orange-cat-sitting-on-a-table-surrounded-by-cosmetics-zM8JkJsYuwY"
    }
];

function ServiceCard({ title, desc, image, benefits }) {
    const cardRef = useRef(null);
    const [isInView, setIsInView] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 }
        );

        if (cardRef.current) observer.observe(cardRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (isInView) {
            const randomTime = Math.floor(Math.random() * 1500) + 2000;
            const timer = setTimeout(() => setIsLoaded(true), randomTime);
            return () => clearTimeout(timer);
        }
    }, [isInView]);

    return (
        <div ref={cardRef} className="group relative flex flex-col items-center justify-center overflow-hidden rounded-3xl p-0.5 w-full max-w-85 mx-auto custom-card-bezier hover:scale-105 card-shadow h-full sm:min-h-[340px] min-h-[280px] md:min-h-[450px]">
            {/* Defaulted to the dark mode blue-500 */}
            <div className="beam-animation absolute h-[160%] w-[160%] rounded-full bg-blue-500 origin-center -z-10" style={{ background: 'linear-gradient(to right, #0a3cff, #0a3cff)' }} />

            {/* Defaulted to bg-blue-900 and white text */}
            <div className="relative z-10 flex h-full w-full flex-col justify-between rounded-[22px] bg-blue-900 p-5 custom-card-bezier group-hover:bg-[#4E4FEB] transition-colors duration-300"
                 style={{
                     backgroundImage: `
                   repeating-linear-gradient(0deg, transparent, transparent 20px, rgba(255, 255, 255, 0.18) 20px, rgba(255, 255, 255, 0.18) 21px),
                   repeating-linear-gradient(90deg, transparent, transparent 30px, rgba(255, 255, 255, 0.14) 30px, rgba(255, 255, 255, 0.14) 31px),
                   repeating-linear-gradient(60deg, transparent, transparent 40px, rgba(255, 255, 255, 0.12) 40px, rgba(255, 255, 255, 0.12) 41px),
                   repeating-linear-gradient(150deg, transparent, transparent 35px, rgba(255, 255, 255, 0.10) 35px, rgba(255, 255, 255, 0.10) 36px)
                `,
                     backgroundBlendMode: 'overlay',
                 }}
            >
                {!isLoaded ? (
                    <div className="flex flex-col items-center justify-center h-full w-full py-12 gap-4">
                        <div className="text-center space-y-3">
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 mx-auto rounded-full border-2 border-blue-200 border-t-blue-600 ${isInView ? 'animate-spin' : 'opacity-50'}`} />
                            <h4 className="text-lg font-bold text-white">{isInView ? 'Strong Point\'s AI Generating...' : 'Waiting...'}</h4>
                            <p className="text-xs text-slate-300">{isInView ? 'Analyzing requirements' : 'Scroll to activate'}</p>
                        </div>
                        <div className="w-full max-w-50 h-2 bg-slate-700 rounded-full overflow-hidden mt-2">
                            <div className={`h-full bg-blue-400 rounded-full ${isInView ? 'animate-load-bar' : 'w-0'}`} />
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col justify-between h-full animate-fade-in">
                        <div className="flex flex-col gap-4">
                            <div className="w-full h-36 md:h-44 overflow-hidden rounded-2xl shadow-xl transition-shadow duration-300 group-hover:shadow-2xl" style={{ boxShadow: '0 20px 40px rgba(2,6,23,0.18), 0 8px 24px rgba(2,6,23,0.08)' }}>
                                <img src={image} alt={title} loading="lazy" className="card-image w-full h-full object-cover custom-card-bezier transition-transform duration-500 group-hover:scale-105" />
                            </div>

                            <div>
                                <h3 className="text-xl font-bold leading-tight text-white custom-card-bezier group-hover:text-white mb-2">{title}</h3>
                                <p className="text-sm text-slate-300 group-hover:text-white opacity-90 leading-relaxed">{desc}</p>
                            </div>

                            <div className="mt-2">
                                <p className="text-sm font-bold text-white group-hover:text-white mb-2">Key Benefits:</p>
                                <ul className="text-sm text-slate-400 group-hover:text-white space-y-1.5 list-disc pl-4 marker:text-blue-500">
                                    {benefits.map((benefit, index) => (
                                        <li key={index}>{benefit}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>


                    </div>
                )}
            </div>
        </div>
    );
}

// Simple Star Icon Component
const StarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="#fbbf24" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
);

// Removed { theme } prop
export default function HomeScreen() {
    const [activeTestimonial, setActiveTestimonial] = useState(0);

    const handleNext = () => {
        setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    };

    const handlePrev = () => {
        setActiveTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
    };

    const currentData = TESTIMONIALS[activeTestimonial];

    // Fade-in observer for feature tiles
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const els = Array.from(document.querySelectorAll('.fade-in-up'));
        if (!els.length) return;

        if (typeof IntersectionObserver === 'undefined') {
            els.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        const io = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        els.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < (window.innerHeight || document.documentElement.clientHeight) - 40) {
                el.classList.add('is-visible');
            } else {
                io.observe(el);
            }
        });

        return () => io.disconnect();
    }, []);

    return (
        // Force transparent bg (assuming parent has dark background)
        <main className="w-full bg-transparent min-h-screen">
            <ServiceHero />

            <section className="max-w-7xl mx-auto mt-20 px-4">
                <div className="min-h-[18vh] flex flex-col items-center justify-center px-4">
                    {/* UPDATED: Even smaller sizes (lg:text-4xl, etc) */}
                    <BlurText 
                        text="What We Do" 
                        delay={0} 
                        animateBy="words" 
                        direction="top" 
                        className="text-base sm:text-xl md:text-2xl lg:text-4xl font-extrabold text-center leading-tight" 
                        style={{ color: '#ffffff' }} 
                    />
                    
                    {/* Forced Light Blue/Grey Color */}
                    <p className="mt-3 max-w-4xl text-center text-lg md:text-xl leading-relaxed" style={{ color: '#e6eefb' }}>
                        Empower your enterprise, ensure seamless execution, and maximize ROI through Strong Point’s comprehensive Professional Services and AI-First Engineering.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-start justify-items-center mt-8 mb-8">
                    {SERVICES.map((s) => (
                        <ServiceCard key={s.id} title={s.title} desc={s.desc} image={s.image} benefits={s.benefits} />
                    ))}
                </div>

                {/* --- WHY CHOOSE Strong Point SECTION --- */}
                <section className="w-full mt-8 md:mt-12 py-8 md:py-12">
                    <div className="max-w-4xl mx-auto flex flex-col items-center justify-center text-center px-4">
                        {/* UPDATED: Even smaller sizes (lg:text-4xl) */}
                        <BlurText 
                            text="Why Choose Strong Point?" 
                            delay={0} 
                            animateBy="words" 
                            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold mb-3 md:mb-4" 
                            style={{ color: '#ffffff' }} 
                        />
                        <p className="mx-auto max-w-3xl text-base sm:text-lg md:text-xl leading-relaxed" style={{ color: '#cbd5e1' }}>
                            At Strong Point, we don’t just adapt to change — we drive it. With deep expertise in AI, Data and Quality Engineering, we help enterprises transform, optimize and accelerate growth with precision, intelligence and agility.
                        </p>
                    </div>

                    {/* Feature tiles */}
                    <div className="max-w-6xl mx-auto mt-6 md:mt-8 px-4">
                        <div className="bg-[#4E4FEB] rounded-2xl md:rounded-3xl shadow-xl p-4 sm:p-6">
                            <style>{`
                         @keyframes fadeInUpCustom { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
                         .fade-in-up { opacity: 0; transform: translateY(12px); }
                         .fade-in-up.is-visible { animation-name: fadeInUpCustom; animation-duration: 600ms; animation-fill-mode: both; animation-timing-function: cubic-bezier(.22,.9,.34,1); animation-delay: var(--delay, 0ms); /* fallback in case animation doesn't start */ opacity: 1; transform: translateY(0); }
                      `}</style>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                                {[
                                    'Bold. Authentic. Expert.',
                                    'Customer Obsessed',
                                    'The Right Team, The Right Size',
                                    'AI-First Approach',
                                    'Trusted by 20+ Fortune 500',
                                    'Strategic Alliances & Global Footprint',
                                    'Accelerators & Frameworks',
                                    'Recognized Industry Experts',
                                ].map((title, i) => (
                                    <div key={i} style={{ '--delay': `${i * 80}ms` }} className="rounded-lg p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center text-center bg-slate-50 transform transition-transform duration-300 hover:-translate-y-4 hover:scale-105 hover:shadow-2xl hover:z-20 relative group fade-in-up">
                                        <div className="mb-3 sm:mb-4 h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg flex items-center justify-center bg-white/10">
                                            {i === 0 && <img src={BOLD} alt="Bold" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                            {i === 1 && <img src={Customer} alt="Customer Obsessed" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                            {i === 2 && <img src={Team} alt="The Right Team" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                            {i === 3 && <img src={AI} alt="AI First" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                            {i === 4 && <img src={Fortune} alt="Fortune 500" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                            {i === 5 && <img src={Global} alt="Global" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                            {i === 6 && <img src={Framework} alt="Framework" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                            {i === 7 && <img src={Expert} alt="Expert" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-lg shadow-2xl drop-shadow-2xl object-contain transform transition-transform duration-300 group-hover:-translate-y-3" />}
                                        </div>
                                        <h4 className="text-sm sm:text-base md:text-lg font-semibold text-[#0f172a] leading-tight">{title}</h4>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* --- Customer Testemonies SECTION --- */}
                <section className="w-full py-16 md:py-24 px-4 overflow-hidden">
                    <div className="max-w-6xl mx-auto text-center px-4">
                        {/* UPDATED: Even smaller sizes (lg:text-4xl) */}
                        <BlurText
                            text="Customer Testimonials"
                            delay={0}
                            animateBy="words"
                            direction="top"
                            className="text-xl md:text-3xl lg:text-4xl font-extrabold"
                            style={{ color: '#ffffff' }}
                        />
                    </div>

                    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center justify-items-center px-4">

                        {/* Left Side: Text Content */}
                        <div className="flex flex-col items-center lg:items-start text-center lg:text-left z-10 animate-fade-in w-full max-w-2xl">
                            {/* 5 Stars */}
                            <div className="flex gap-1 mb-6">
                                {[...Array(5)].map((_, i) => (
                                    <StarIcon key={i} />
                                ))}
                            </div>

                            {/* Quote */}
                            <h2 className="text-lg md:text-xl lg:text-2xl leading-[1.1] mb-8 tracking-tight transition-all duration-300" style={{ color: '#ffffff' }}>
                                {currentData.quote}
                            </h2>

                            {/* Author & Nav */}
                            <div className="w-full flex flex-col items-center lg:flex-row lg:items-center lg:justify-between gap-6 mt-4">
                                <div className="text-center lg:text-left">
                                    <h4 className="font-bold text-lg leading-tight" style={{ color: '#ffffff' }}>{currentData.author}</h4>
                                    <p className="text-sm font-medium" style={{ color: '#94a3b8' }}>{currentData.role}</p>
                                </div>

                                {/* Navigation Buttons */}
                                <div className="flex gap-4">
                                    <button
                                        onClick={handlePrev}
                                        className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-slate-700 flex items-center justify-center hover:bg-slate-800 transition-colors cursor-pointer"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="stroke-white">
                                            <path d="M19 12H5M5 12L12 19M5 12L12 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-slate-700 flex items-center justify-center hover:bg-slate-800 transition-colors cursor-pointer"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="stroke-white">
                                            <path d="M5 12H19M19 12L12 5M19 12L12 19" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Image Collage */}
                        <div className="relative w-full h-[420px] md:h-[500px] lg:h-[600px] mt-8 lg:mt-0 hidden lg:block">
                            {/* Top Right: Woman Portrait */}
                            <img
                                src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80"
                                className="absolute top-0 right-8 md:right-12 lg:right-16 w-36 md:w-48 h-48 md:h-60 object-cover rounded-lg shadow-xl hover:scale-105 transition-transform duration-300 z-10"
                                alt="Team member"
                                loading="lazy"
                            />

                            {/* Middle Left: Man at Desk (Overlapping the woman image) */}
                            <img
                                src="https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?auto=format&fit=crop&w=400&q=80"
                                className="absolute top-16 right-36 md:right-44 lg:right-56 w-36 md:w-48 h-40 md:h-48 object-cover rounded-lg shadow-xl hover:scale-105 transition-transform duration-300 z-20"
                                alt="Working at desk"
                                loading="lazy"
                            />

                            {/* Bottom Left: Woman at Table */}
                            <img
                                src="https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=400&q=80"
                                className="absolute bottom-[20%] left-6 md:left-8 w-44 md:w-56 h-36 md:h-44 object-cover rounded-lg shadow-xl hover:scale-105 transition-transform duration-300 z-10"
                                alt="Architect"
                                loading="lazy"
                            />

                            {/* Bottom Middle: Two Women */}
                            <img
                                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
                                className="absolute bottom-0 left-[40%] md:left-[45%] w-36 md:w-40 h-56 md:h-64 object-cover rounded-lg shadow-xl hover:scale-105 transition-transform duration-300 z-30"
                                alt="Team meeting"
                                loading="lazy"
                            />

                            {/* Bottom Right: Woman Portrait */}
                            <img
                                src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80"
                                className="absolute bottom-[25%] right-0 md:-right-4 lg:-right-8 w-36 md:w-44 h-36 md:h-44 object-cover rounded-lg shadow-xl hover:scale-105 transition-transform duration-300 z-20"
                                alt="Colleague"
                                loading="lazy"
                            />
                        </div>

                        {/* Mobile Fallback for Images (Simple Grid) - HIDDEN */}
                        <div className="hidden">
                            <img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80" className="rounded-lg shadow-lg" alt="Team" loading="lazy" />
                            <img src="https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?auto=format&fit=crop&w=300&q=80" className="rounded-lg shadow-lg mt-8" alt="Team" loading="lazy" />
                            <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80" className="rounded-lg shadow-lg" alt="Team" loading="lazy" />
                        </div>

                    </div>
                </section>

            </section>
        </main>
    );
}