import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import BlurText from "../design/BlurText.jsx";
import DataAssetsIcon from "../../assets/data-asset-1.png";
import CloudIcon from "../../assets/cloud-migration-1.png";
import AppModernizationIcon from "../../assets/application-modernization-1.png";
import ProfessionalServicesIcon from "../../assets/professional-services-1.png";
import { X } from "lucide-react";


const services = [
    {
        id: "01",
        title: "Professional Services",
        slug: "pro",
        description: "Leverage AI to automate workflows and uncover hidden insights in your data.",
        Icon: ProfessionalServicesIcon,
        subTabs: [
            { id: "p1", title: "AI Consulting", description: "Identifying high-impact use cases for Artificial Intelligence within your specific industry domain.", features: ["Use Case Discovery", "Feasibility Study", "Model Selection", "Ethics Review"] },
            { id: "p2", title: "Automation", description: "Replacing manual, repetitive tasks with intelligent RPA and script-based automation solutions.", features: ["RPA", "Workflow Optimization", "Scripting", "Bot Development"] },
            { id: "p3", title: "Custom Development", description: "Building bespoke software solutions tailored exactly to your unique operational requirements.", features: ["Full Stack", "Mobile Apps", "API Integration", "UX/UI Design"] },
            { id: "p4", title: "Managed Support", description: "Ongoing maintenance, monitoring, and optimization to ensure your systems run at peak performance.", features: ["24/7 Monitoring", "Patch Management", "Performance Tuning", "SLA Guarantee"] }
        ]
    },
    {
        id: "02",
        title: "App Modernization",
        slug: "apps",
        description: "Revitalize your legacy applications with modern architectures and microservices.",
        Icon: AppModernizationIcon,
        subTabs: [
            { id: "a1", title: "Legacy Assessment", description: "Deep-dive analysis of existing codebases to identify technical debt and modernization opportunities.", features: ["Code Analysis", "Tech Debt Audit", "Refactoring Plan", "Dependency Mapping"] },
            { id: "a2", title: "Microservices", description: "Decoupling monolithic applications into agile, independently deployable microservices.", features: ["API Design", "Containerization", "Service Mesh", "Event-Driven"] },
            { id: "a3", title: "Containerization", description: "Packaging applications with Docker and Kubernetes for consistent environments from dev to production.", features: ["Docker", "Kubernetes", "Orchestration", "Scalability"] },
            { id: "a4", title: "DevOps Integration", description: "Streamlining development workflows with automated CI/CD pipelines and testing frameworks.", features: ["CI/CD Pipelines", "Automated Testing", "Monitoring", "Agile Workflow"] }
        ]
    },
    {
        id: "03",
        title: "Cloud Migration",
        slug: "cloud",
        description: "Seamlessly move your operations to the cloud with minimal downtime.",
        Icon: CloudIcon,
        subTabs: [
            { id: "c1", title: "Migration Strategy", description: "Developing a risk-free migration plan tailored to your specific business needs and legacy constraints.", features: ["Risk Assessment", "Cost Estimation", "Timeline Planning", "Vendor Selection"] },
            { id: "c2", title: "Cloud Security", description: "Implementing Zero Trust architecture and advanced encryption to protect your assets in the cloud.", features: ["Zero Trust", "Encryption", "Identity Management", "Compliance"] },
            { id: "c3", title: "Infrastructure as Code", description: "Automating infrastructure provisioning using Terraform or Ansible for consistent and rapid deployment.", features: ["Terraform", "Automation", "CI/CD Integration", "Version Control"] },
            { id: "c4", title: "Cost Optimization", description: "Analyzing usage patterns to right-size instances and implement auto-scaling for maximum cost efficiency.", features: ["Resource Audits", "Auto-scaling", "Budget Alerts", "Spot Instances"] }
        ]
    },
    {
        id: "04",
        title: "Enterprise Data Modernization",
        slug: "data",
        description: "Transform your legacy data systems into agile, scalable, and secure infrastructures.",
        Icon: DataAssetsIcon,
        subTabs: [
            { id: "s1", title: "Data Strategy", description: "Aligning your business goals with a robust technical roadmap. We define how data is collected, stored, and utilized to create measurable value.", features: ["Roadmap Development", "ROI Analysis", "Tech Stack Selection", "KPI Definition"] },
            { id: "s2", title: "Data Governance", description: "Ensuring data accuracy, consistency, and security across your organization through established policies and standards.", features: ["Compliance Audits", "Security Frameworks", "Access Control", "Data Quality"] },
            { id: "s3", title: "Data Engineering", description: "Building resilient pipelines that ingest, process, and store data efficiently for real-time analytics.", features: ["ETL/ELT Pipelines", "Data Warehousing", "Real-time Processing", "Cloud Storage"] },
            { id: "s4", title: "Modern Architecture", description: "Designing scalable data mesh and fabric architectures that support future growth and AI integration.", features: ["Data Mesh", "Microservices", "Scalability", "Serverless"] }
        ]
    },
];

const renderServiceIcon = (id) => {
    const commonClasses = "h-7 w-7";
    switch (id) {
        case "01": return <svg className={commonClasses} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="12" cy="7" rx="6" ry="3" stroke="currentColor" strokeWidth="1.6" /><path d="M6 7v10c0 1.66 2.686 3 6 3s6-1.34 6-3V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M6 12c0 1.66 2.686 3 6 3s6-1.34 6-3" stroke="currentColor" strokeWidth="1.6" /></svg>;
        case "02": return <svg className={commonClasses} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 16.5c-1.933 0-3.5-1.567-3.5-3.5 0-1.74 1.28-3.274 3.003-3.476A4.001 4.001 0 0115 8.5c2.21 0 4 1.79 4 4 0 2.02-1.507 3.675-3.462 3.967" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M10.75 18.5h5.5a2.25 2.25 0 000-4.5h-.553M9.25 18.5H8A2.5 2.5 0 018 13.5h.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        case "03": return <svg className={commonClasses} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.6" /><path d="M9 9h6M9 12h6M9 15h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M16.5 5.5V4a1.5 1.5 0 00-1.5-1.5h-6A1.5 1.5 0 007.5 4v1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
        case "04": return <svg className={commonClasses} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="8" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M9 8V6a2 2 0 012-2h2a2 2 0 012 2v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M9 12h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M9 15h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
        default: return null;
    }
};

function ServiceSection() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [subTabActiveIndex, setSubTabActiveIndex] = useState(0);

    const intervalRef = useRef(null);
    const modalIntervalRef = useRef(null);

    const location = useLocation();
    const navigate = useNavigate();

    const slugToService = useMemo(() => {
        const map = {};
        services.forEach((s) => { if (s.slug) map[s.slug] = s; });
        return map;
    }, []);

    const currentHash = location.hash ? location.hash.replace('#', '') : '';
    const selectedService = currentHash && slugToService[currentHash] ? slugToService[currentHash] : null;
    const modalOpen = Boolean(selectedService);

    const startInterval = useCallback(() => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            setActiveIndex((prevIndex) => (prevIndex + 1) % services.length);
        }, 5000);
    }, []);

    const startModalInterval = useCallback(() => {
        if (modalIntervalRef.current) clearInterval(modalIntervalRef.current);
        if (!selectedService) return;

        modalIntervalRef.current = setInterval(() => {
            setSubTabActiveIndex((prev) => (prev + 1) % selectedService.subTabs.length);
        }, 5000);
    }, [selectedService]);

    useEffect(() => {
        startInterval();
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            if (modalIntervalRef.current) clearInterval(modalIntervalRef.current);
        };
    }, [startInterval]);

    useEffect(() => {
        let resetTimer = null;
        if (modalOpen) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            resetTimer = setTimeout(() => setSubTabActiveIndex(0), 0);
        } else {
            startInterval();
            if (modalIntervalRef.current) clearInterval(modalIntervalRef.current);
        }
        return () => {
            if (resetTimer) clearTimeout(resetTimer);
        };
    }, [modalOpen, startInterval]);

    useEffect(() => {
        if (modalOpen && selectedService) {
            startModalInterval();
        }
        return () => {
            if (modalIntervalRef.current) clearInterval(modalIntervalRef.current);
        };
    }, [modalOpen, selectedService, startModalInterval]);

    const handleMainTabClick = (index) => {
        if (modalOpen) return;
        setActiveIndex(index);
        startInterval();
    };

    const handleOpenModal = (service) => {
        try {
            if (navigate) {
                navigate({ pathname: window.location.pathname, search: window.location.search, hash: `#${service.slug}` }, { replace: true });
            }
        } catch (err) { void err; }
        try {
            if (typeof window !== 'undefined') {
                if (window.history && window.history.replaceState) {
                    window.history.replaceState(null, '', window.location.pathname + window.location.search + `#${service.slug}`);
                }
            }
        } catch (err) { void err; }
        setSubTabActiveIndex(0);
    };

    const handleCloseModal = () => {
        try {
            if (navigate) {
                navigate({ pathname: window.location.pathname, search: window.location.search, hash: '' }, { replace: true });
            }
        } catch (err) { void err; }
        try {
            if (typeof window !== 'undefined' && window.history && window.location.hash) {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        } catch (err) { void err; }

        if (modalIntervalRef.current) {
            clearInterval(modalIntervalRef.current);
            modalIntervalRef.current = null;
        }
        setSubTabActiveIndex(0);
    };

    const handleSubTabClick = (idx) => {
        setSubTabActiveIndex(idx);
        startModalInterval();
    };

    const activeSubService = selectedService ? selectedService.subTabs[subTabActiveIndex] : null;

    return (
        // Fixed typo: ptç-8 -> pt-8
        <section className="pt-8 md:pt-24 w-full relative">
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="relative flex flex-col items-center">

                    <div className="text-center mb-8 md:mb-10 max-w-3xl">
                        <span className="inline-flex h-8 items-center justify-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest backdrop-blur-md mb-6" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "#ffffff" }}>
                            Our Capabilities
                        </span>
                        <div className="flex flex-col justify-center items-center text-white mb-6 md:mb-8">
                            {/* UPDATED: Reduced sizes (text-3xl/6xl -> text-2xl/4xl) */}
                            <BlurText text="Services Tailored" delay={0} animateBy="words" direction="top" className="text-2xl md:text-4xl lg:text-5xl font-bold leading-tight" style={{ color: "#ffffff" }} />
                            <BlurText text="for Your Growth" delay={200} animateBy="words" direction="top" className="text-2xl md:text-4xl lg:text-5xl font-bold leading-tight" style={{ color: "#e2e8f0" }} />
                        </div>
                    </div>

                    <div className="w-full mb-8 md:mb-10">
                        <div className="flex flex-wrap justify-center items-center gap-2 md:gap-4 px-2 md:px-4">
                            {services.map((service, index) => (
                                <button
                                    key={service.id}
                                    onClick={() => handleMainTabClick(index)}
                                    // Slight text reduction if needed, though text-base is usually fine
                                    className={`cursor-pointer px-4 py-2 md:px-6 md:py-3 rounded-full text-xs md:text-sm font-bold transition-all duration-300 border ${activeIndex === index ? 'bg-white text-[#4E4FEB] border-white shadow-lg scale-105' : 'bg-transparent text-white/70 border-white/20 hover:bg-white/10 hover:border-white/40'}`}
                                >
                                    {service.title}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="w-full max-w-5xl relative min-h-[550px] md:h-[550px] flex items-center justify-center">
                        {services.map((service, index) => (
                            <div
                                key={service.id}
                                className={`absolute top-0 w-full h-full flex flex-col md:flex-row items-center md:items-center justify-between p-6 md:p-14 rounded-[2rem] md:rounded-[2.5rem] bg-[#4E4FEB] shadow-2xl overflow-hidden transition-all duration-500 ease-out ${activeIndex === index ? 'opacity-100 scale-100 z-10 translate-y-0' : 'opacity-0 scale-95 z-0 translate-y-8 pointer-events-none'}`}
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                                <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

                                <div className="relative z-10 w-full md:w-1/2 flex flex-col items-start text-left mb-8 md:mb-0">
                                    <div className="h-12 w-12 md:h-14 md:w-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 md:mb-6 border border-white/10 shadow-lg">
                                        <div className="text-white">
                                            {React.cloneElement(renderServiceIcon(service.id), { className: "h-6 w-6 md:h-7 md:w-7 text-white" })}
                                        </div>
                                    </div>
                                    {/* UPDATED: Reduced card title sizes */}
                                    <h3 className="text-xl md:text-3xl font-bold mb-3 md:mb-4 text-white">{service.title}</h3>
                                    {/* UPDATED: Reduced card description sizes */}
                                    <p className="text-sm md:text-base leading-relaxed mb-6 md:mb-8 text-white/90 font-medium">{service.description}</p>
                                    <button onClick={() => handleOpenModal(service)} className="cursor-pointer rounded-full bg-white px-6 py-2 md:px-8 md:py-3 text-sm font-bold text-[#4E4FEB] shadow-lg transition-transform hover:scale-105 hover:bg-slate-50 flex items-center gap-2">
                                        Learn More <span>&rarr;</span>
                                    </button>
                                </div>

                                <div className="relative z-10 w-full md:w-1/2 h-full flex items-center justify-center mt-4 md:mt-0">
                                    <img src={service.Icon} alt={`${service.title} icon`} className="w-[80%] max-w-[220px] md:max-w-[350px] object-contain drop-shadow-2xl animate-float" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* --- MODAL SECTION --- */}
            {modalOpen && selectedService && activeSubService && (
                <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center px-0 md:px-4 overflow-hidden">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={handleCloseModal}></div>

                    {/* MODAL CONTAINER */}
                    <div onClick={(e) => e.stopPropagation()} className="relative z-10 bg-white rounded-t-[2rem] md:rounded-[2rem] w-full max-w-5xl h-[83vh] md:h-[500px] overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in slide-in-from-bottom-10 md:zoom-in duration-300">

                        <button
                            onClick={(e) => { e.stopPropagation(); handleCloseModal(); }}
                            className="cursor-pointer absolute top-4 right-4 z-50 p-2 rounded-full bg-white text-gray-500 hover:bg-gray-100 hover:text-black transition-colors shadow-lg border border-gray-100 pointer-events-auto"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {/* LEFT/TOP PANEL: Navigation */}
                        <div className="w-full md:w-1/3 bg-white p-5 md:p-6 flex flex-col border-b md:border-b-0 md:border-r border-gray-100 flex-shrink-0 z-20">
                            <div className="mb-3 md:mb-4">
                                <span className="px-3 py-1 bg-[#4E4FEB]/10 text-[#4E4FEB] text-[10px] font-bold tracking-wider rounded-md">
                                    Strong Point EXPERTISE
                                </span>
                            </div>

                            {/* UPDATED: Reduced Modal Title */}
                            <h2 className="text-lg md:text-2xl font-bold text-[#111827] mb-4 md:mb-8 leading-tight pr-8">
                                {selectedService.title}
                            </h2>

                            {/* MODERNIZED MOBILE TABS */}
                            <div className="grid grid-cols-2 gap-2 md:flex md:flex-col md:gap-4 md:space-y-0">
                                {selectedService.subTabs.map((sub, idx) => (
                                    <button
                                        key={sub.id}
                                        onClick={() => handleSubTabClick(idx)}
                                        className={`cursor-pointer group relative flex items-center justify-center md:justify-start transition-all duration-300 
                                            /* Mobile Styles */
                                            rounded-xl px-2 py-3 text-center border
                                            ${subTabActiveIndex === idx
                                                ? 'bg-[#4E4FEB] text-white border-[#4E4FEB] shadow-md shadow-blue-500/20 scale-[1.02]'
                                                : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100 hover:border-slate-200'}
                                            
                                            /* Desktop Overrides (Revert to List Style) */
                                            md:bg-transparent md:border-none md:shadow-none md:rounded-none md:p-0 md:text-left md:scale-100 md:hover:bg-transparent
                                            ${subTabActiveIndex === idx ? 'md:opacity-100 md:translate-x-2' : 'md:opacity-50 md:hover:opacity-80'}
                                        `}
                                    >
                                        {/* Desktop Dot Indicator */}
                                        <div className={`hidden md:block w-1.5 h-1.5 rounded-full mr-3 transition-colors ${subTabActiveIndex === idx ? 'bg-[#4E4FEB]' : 'bg-gray-300 group-hover:bg-[#4E4FEB]/50'}`}></div>

                                        {/* Label: Reduced sizes */}
                                        <span className={`text-xs sm:text-sm md:text-base font-bold transition-all ${subTabActiveIndex === idx ? 'md:text-[#111827]' : 'md:text-gray-500'}`}>
                                            {sub.title}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT/BOTTOM PANEL: Content */}
                        <div className="w-full md:w-2/3 p-4 md:p-6 flex items-start md:items-center justify-center bg-gray-50 overflow-y-auto">
                            <div key={activeSubService.id} className="w-full min-h-max md:min-h-[400px] bg-[#4E4FEB] rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-10 relative overflow-hidden shadow-xl flex flex-col justify-start md:justify-between animate-in fade-in slide-in-from-right-4 duration-500">

                                <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                                <div className="absolute bottom-0 left-0 w-60 h-60 bg-black/10 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none"></div>

                                <div className="relative z-10">
                                    <div className="h-8 w-8 md:h-10 md:w-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-4 border border-white/10 shadow-lg text-white font-bold text-xs md:text-sm">
                                        0{subTabActiveIndex + 1}
                                    </div>

                                    {/* UPDATED: Reduced inner modal content title */}
                                    <h3 className="text-lg md:text-3xl font-bold text-white mb-3 md:mb-4">
                                        {activeSubService.title}
                                    </h3>

                                    {/* UPDATED: Reduced inner modal content description */}
                                    <p className="text-blue-100 text-xs md:text-sm leading-relaxed mb-6 max-w-xl">
                                        {activeSubService.description}
                                    </p>
                                </div>

                                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                                    {activeSubService.features.map((feature, i) => (
                                        <div key={i} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2.5 backdrop-blur-sm border border-white/5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-white flex-shrink-0"></div>
                                            <span className="text-white font-medium text-xs md:text-sm">{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </section>
    );
}

export default ServiceSection;