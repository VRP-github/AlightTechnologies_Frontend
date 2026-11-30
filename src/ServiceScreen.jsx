import React, { useEffect } from "react";
import Hero from "./components/service-screen-design/Hero.jsx";
// import HomeAbout from "./components/service-screen-design/HomeAbout.jsx";
import ServiceSection from "./components/service-screen-design/ServiceSection.jsx";
import AdvertiseCard from "./components/service-screen-design/AdvertizeCard.jsx";

export default function ServiceScreen({ theme }) {
    const themeClass = theme === "dark" ? "dark" : "";

    useEffect(() => {
        console.log("[ServiceScreen] theme", theme, "class", themeClass);
    }, [theme, themeClass]);


    return (
        <div className={`${themeClass} relative min-h-dvh w-full flex flex-col text-slate-900 dark:text-white transition-colors duration-300 overflow-hidden`}>

            <div className="relative z-10">
                <Hero />
                {/* <HomeAbout /> */}
                <ServiceSection theme={theme} />
                <AdvertiseCard theme={theme} />
            </div>
        </div>
    );
}