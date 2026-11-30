// File: `frontend/src/components/ProfessionalServices.jsx`
import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import BlurText from "../design/BlurText.jsx";
import ProfessionalServicesIcon from "../../assets/professional-services-1.png";

gsap.registerPlugin(ScrollTrigger);

const profServices = [
    {
        id: "01",
        title: "IT Staffing Solutions",
        description: "Bridging the gap between talent and demand. We provide flexible partnership models to recruit the perfect technical individuals for your unique projects.",
        features: ["Contract & Permanent", "Specialized Skill Matching", "Rapid Talent Deployment"]
    },
    {
        id: "02",
        title: "Quality Recruitment",
        description: "Our systematic approach to vetting ensures you only pay for the skills you need. We significantly reduce the risk of a 'bad hire' while maximizing cost savings.",
        features: ["Rigorous Technical Vetting", "Cultural Fit Analysis", "Retention Focused"]
    },
    {
        id: "03",
        title: "Application Support",
        description: "Ensure operational continuity with dedicated support teams. We manage and maintain your critical business applications so your team can focus on innovation.",
        features: ["24/7 Monitoring", "Issue Remediation", "System Maintenance"]
    },
    {
        id: "04",
        title: "Strategic Advisory",
        description: "Aligning technology with long-term business goals. We provide the expertise needed to navigate complex digital transformations and change management.",
        features: ["Business Intelligence", "Growth Strategy", "Process Optimization"]
    },
];

function ProfessionalServices({ theme = "light" }) {
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const fillRef = useRef(null);
    const itemsRef = useRef([]);
    const cardsRef = useRef([]);
    const stopsRef = useRef([]);

    const isDark = theme === "dark";
    const inactiveColor = isDark ? "rgba(255, 255, 255, 0.4)" : "#475569";
    const activeColor = isDark ? "#ffffff" : "#000000";
    const trackColor = isDark ? "rgba(255,255,255,0.2)" : "#e2e8f0";
    const fillColor = isDark ? "#ffffff" : "#4E4FEB";

    useGSAP(
        () => {
            const items = itemsRef.current;
            const cards = cardsRef.current;
            const fill = fillRef.current;
            const stops = stopsRef.current;

            gsap.set(cards, { autoAlpha: 0, scale: 0.95 });
            gsap.set(cards[0], { autoAlpha: 1, scale: 1 });
            gsap.set(items, { "--item-color": "var(--service-inactive)" });
            gsap.set(items[0], { "--item-color": "var(--service-active)" });

            if (stops?.length) {
                gsap.set(stops, { backgroundColor: trackColor });
                gsap.set(stops[0], {
                    backgroundColor: fillColor,
                    boxShadow: '0 0 8px rgba(78,79,235,0.25)'
                });
            }

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: triggerRef.current,
                    start: "center center",
                    end: "+=2500",
                    pin: true,
                    scrub: 1,
                    snap: { snapTo: "labels", duration: 0.25 },
                    invalidateOnRefresh: true,
                },
            });

            profServices.forEach((_, i) => {
                const labelName = `service-${i}`;
                tl.addLabel(labelName, i * 0.5);
                if (i > 0) {
                    tl.to(items[i-1], { "--item-color": "var(--service-inactive)", duration: 0.2 }, i * 0.5)
                      .to(items[i], { "--item-color": "var(--service-active)", duration: 0.2 }, "<")
                      .to(cards[i-1], { autoAlpha: 0, scale: 0.95, duration: 0.2 }, "<")
                      .to(cards[i], { autoAlpha: 1, scale: 1, duration: 0.2 }, "<")
                      .to(stops[i-1], { backgroundColor: trackColor, duration: 0.2 }, "<")
                      .to(stops[i], { backgroundColor: fillColor, duration: 0.2 }, "<");
                }
            });

            tl.to(fill, { scaleY: 1, ease: "none", duration: tl.duration() }, 0);
        },
        { scope: containerRef, dependencies: [theme] }
    );

    return (
        <section ref={containerRef} className="py-24 w-full bg-slate-50 transition-colors duration-300"
            style={{ "--service-active": activeColor, "--service-inactive": inactiveColor }}>

            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                <div ref={triggerRef} className="relative">
                    <div className="relative z-10 flex flex-col lg:flex-row items-center h-[80vh] px-8 md:px-12 py-12">

                        {/* Left Side Navigation */}
                        <div className="w-full lg:w-5/12 mb-12 lg:mb-0 relative pr-10">
                            <span className="inline-flex h-8 items-center justify-center rounded-full px-4 py-1 text-xs font-bold uppercase tracking-widest mb-6"
                                  style={{ backgroundColor: "rgba(78,79,235,0.1)", color: "#4E4FEB" }}>
                                Workforce Excellence
                            </span>

                            <div className="mb-12 flex flex-col justify-center">
                                <BlurText text="Professional" delay={0} className="text-4xl md:text-5xl font-bold text-[#0f172a]" />
                                <BlurText text="Services" delay={200} className="text-4xl md:text-5xl font-bold text-[#4E4FEB]" />
                            </div>

                            <div className="relative pl-8">
                                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full bg-slate-200" />
                                <div ref={fillRef} className="absolute left-0 top-0 w-1 rounded-full origin-top bg-[#4E4FEB]" />

                                <ul className="space-y-10">
                                    {profServices.map((service, index) => (
                                        <li key={service.id} ref={(el) => (itemsRef.current[index] = el)}
                                            className="relative text-2xl font-bold transition-colors cursor-default pl-6"
                                            style={{ color: "var(--item-color)" }}>
                                            <span ref={(el) => (stopsRef.current[index] = el)}
                                                className="absolute left-0 top-1/2 -translate-y-1/2 h-3 w-3 rounded-full transition-all" />
                                            {service.title}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Right Side Content Cards */}
                        <div className="w-full lg:w-7/12 relative h-[50vh] lg:h-[60vh] flex items-center justify-center">
                            {profServices.map((service, index) => (
                                <div key={service.id} ref={(el) => (cardsRef.current[index] = el)}
                                    className="absolute top-0 left-0 w-full h-full flex flex-col justify-center p-10 md:p-14 rounded-[2.5rem] bg-[#4E4FEB] shadow-2xl text-white overflow-hidden">

                                    <div className="relative z-10">
                                        <div className="h-14 w-14 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-8 border border-white/10 font-bold">
                                           0{index + 1}
                                        </div>

                                        <h3 className="text-3xl md:text-4xl font-bold mb-4">{service.title}</h3>
                                        <p className="text-lg opacity-90 mb-8 max-w-md">{service.description}</p>

                                        <div className="grid grid-cols-2 gap-4 mb-8">
                                            {service.features.map(feature => (
                                                <div key={feature} className="flex items-center gap-2 text-sm font-medium bg-white/10 py-2 px-3 rounded-lg">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-white" />
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>

                                        <button className="rounded-full bg-white px-8 py-3 text-sm font-bold text-[#4E4FEB] transition-transform hover:scale-105">
                                            Partner With Us
                                        </button>
                                    </div>

                                    <img src={ProfessionalServicesIcon} alt="" className="absolute -bottom-10 -right-10 w-64 h-64 opacity-10 pointer-events-none" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ProfessionalServices;