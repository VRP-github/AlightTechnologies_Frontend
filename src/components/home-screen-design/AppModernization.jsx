// File: `frontend/src/components/AppModernization.jsx`
import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import BlurText from "../design/BlurText.jsx";
import AppIcon from "../../assets/application-modernization-1.png";

gsap.registerPlugin(ScrollTrigger);

const appServices = [
    {
        id: "01",
        title: "Legacy Audit",
        description: "We dive deep into your existing codebase to identify bottlenecks and obsolete technologies. We build a business case for modernizing your oldest assets.",
        features: ["Codebase Analysis", "Refactoring Roadmap", "Risk Discovery"]
    },
    {
        id: "02",
        title: "Microservices",
        description: "Break away from rigid monoliths. We decouple your application into agile microservices that can be updated, scaled, and managed independently.",
        features: ["API-First Design", "Service Decoupling", "Scalable Logic"]
    },
    {
        id: "03",
        title: "Containerization",
        description: "Package your applications for consistency across environments. Using Docker and Kubernetes, we ensure your apps run the same in dev as they do in prod.",
        features: ["Docker/Kubernetes", "Environment Parity", "Orchestration"]
    },
    {
        id: "04",
        title: "DevSecOps",
        description: "Integrating security and automation into your development lifecycle. We build CI/CD pipelines that let you deploy updates daily, not quarterly.",
        features: ["CI/CD Pipelines", "Automated Testing", "Security-as-Code"]
    },
];

function AppModernization({ theme = "light" }) {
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

    useGSAP(() => {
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
            gsap.set(stops[0], { backgroundColor: fillColor, boxShadow: '0 0 8px rgba(78,79,235,0.25)' });
        }

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerRef.current,
                start: "center center",
                end: "+=2500",
                pin: true,
                scrub: 1,
                snap: { snapTo: "labels", duration: 0.25 },
            },
        });

        appServices.forEach((_, i) => {
            tl.addLabel(`app-${i}`, i * 0.5);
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
    }, { scope: containerRef, dependencies: [theme] });

    return (
        <section ref={containerRef} className="py-24 w-full bg-slate-50 transition-colors duration-300"
            style={{ "--service-active": activeColor, "--service-inactive": inactiveColor }}>
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                <div ref={triggerRef} className="relative">
                    <div className="relative z-10 flex flex-col lg:flex-row items-center h-[80vh] px-8 md:px-12 py-12">
                        <div className="w-full lg:w-5/12 mb-12 lg:mb-0 relative pr-10">
                            <span className="inline-flex h-8 items-center justify-center rounded-full px-4 py-1 text-xs font-bold uppercase tracking-widest mb-6"
                                  style={{ backgroundColor: "rgba(78,79,235,0.1)", color: "#4E4FEB" }}>
                                Modern Engineering
                            </span>
                            <div className="mb-12 flex flex-col justify-center">
                                <BlurText text="Application" delay={0} className="text-4xl md:text-5xl font-bold text-[#0f172a]" />
                                <BlurText text="Modernization" delay={200} className="text-4xl md:text-5xl font-bold text-[#4E4FEB]" />
                            </div>
                            <div className="relative pl-8">
                                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full bg-slate-200" />
                                <div ref={fillRef} className="absolute left-0 top-0 w-1 rounded-full origin-top bg-[#4E4FEB]" />
                                <ul className="space-y-10">
                                    {appServices.map((service, index) => (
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
                        <div className="w-full lg:w-7/12 relative h-[50vh] lg:h-[60vh] flex items-center justify-center">
                            {appServices.map((service, index) => (
                                <div key={service.id} ref={(el) => (cardsRef.current[index] = el)}
                                    className="absolute top-0 left-0 w-full h-full flex flex-col justify-center p-10 md:p-14 rounded-[2.5rem] bg-[#4E4FEB] shadow-2xl text-white">
                                    <div className="relative z-10">
                                        <div className="h-14 w-14 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-8 border border-white/10 text-xl font-bold">
                                           0{index + 1}
                                        </div>
                                        <h3 className="text-3xl md:text-4xl font-bold mb-4">{service.title}</h3>
                                        <p className="text-lg opacity-90 mb-8">{service.description}</p>
                                        <div className="grid grid-cols-2 gap-4">
                                            {service.features.map(f => (
                                                <div key={f} className="flex items-center gap-2 text-sm font-medium bg-white/10 py-2 px-3 rounded-lg">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-white" /> {f}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <img src={AppIcon} alt="" className="absolute -bottom-10 -right-10 w-64 h-64 opacity-10 pointer-events-none" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default AppModernization;