import React from "react";
import { useNavigate } from 'react-router-dom';

const ServiceCards = () => {
    const navigate = useNavigate();

    const cards = [
        // {
        //     letter: "S",
        //     title: "Services",
        //     description: "Comprehensive IT solutions tailored for you.",
        //     image: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        //     slug: "" // opens /services without a specific modal
        // },
        {
            letter: "P",
            title: "Professional Services",
            description: "Managing changes for digital transformation.\nComprehensive IT solutions tailored for you.",
            image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
            slug: "pro"
        },
        {
            letter: "A",
            title: "App Modernization",
            description: "Engineering the next on existing technologies.",
            image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
            slug: "apps"
        },
        {
            letter: "C",
            title: "Cloud Migration",
            description: "Accelerating defined outcomes with cloud accelerators.",
            image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
            slug: "cloud"
        },
        {
            letter: "E",
            title: "Enterprise Data Modernization",
            description: "Revitalizing data through digital possibilities.",
            image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
            slug: "data"
        },
    ];

    const openService = (slug) => {
        if (!slug) return navigate('/services');
        navigate({ pathname: '/services', hash: `#${slug}` });
    };

    return (
        <div className="h-full min-h-0 w-full">
            <div className="flex h-full min-h-0 w-full overflow-hidden rounded-2xl bg-black font-sans transition-colors duration-300">
                {cards.map((item, index) => (
                    <div
                        key={index}
                        tabIndex={0}
                        aria-label={item.title}
                        className="group relative flex h-full flex-1 cursor-pointer items-center justify-center overflow-hidden border-r border-white/10 transition-all duration-500 ease-in-out hover:flex-3 focus-within:flex-3 last:border-r-0"
                    >
                        <div className="absolute inset-0 h-full w-full">
                            <img
                                src={item.image}
                                alt={item.title}
                                className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 ease-in-out group-hover:scale-110"
                            />

                            <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/50 to-transparent" />
                        </div>

                        <div className="relative z-20 flex flex-col items-center justify-center transition-transform duration-500 group-hover:-translate-y-8">
                            <h2
                                className={`text-6xl sm:text-7xl md:text-9xl font-black font-mono leading-none text-center text-white drop-shadow-xl ${
                                    item.letter === "S" ? "translate-y-1.5" : ""
                                }`}
                            >
                                {item.letter}
                            </h2>
                            <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-white/80 opacity-100 transition-opacity duration-300 group-hover:opacity-0 md:text-sm hidden md:block">
                                {item.title}
                            </p>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 z-30 flex translate-y-4 flex-col justify-end p-6 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                            <h3 className="mb-1 text-xl font-bold text-white">{item.title}</h3>
                            <p className="mb-3 line-clamp-2 text-sm font-medium leading-snug text-gray-300">
                                {item.description}
                            </p>

                            <div
                                className="group/link w-fit"
                                role="button"
                                tabIndex={0}
                                onClick={() => openService(item.slug)}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { openService(item.slug); e.preventDefault(); } }}
                            >
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold uppercase tracking-widest text-[#4E4FEB] transition-colors group-hover:text-blue-600 md:text-sm">
                                        Learn More
                                    </span>
                                    <ArrowIcon />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ArrowIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={3}
        className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1 stroke-[#4E4FEB]"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.25 4.5l7.5 7.5-7.5 7.5"
        />
    </svg>
);

export default ServiceCards;