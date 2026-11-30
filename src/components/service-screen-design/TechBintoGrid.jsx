// BentoPortfolio.jsx
import React from "react";
import { BarChart3, MapPin, Server, Database, Terminal, Twitter, Linkedin, Instagram, Facebook, MessageCircle } from "lucide-react";
import Logo from "../../assets/logo.png";
import VisionLogo from "../../assets/vision-logo.png";
import Google from "../../assets/company_logos/google-logo.png";
import Databricks from "../../assets/company_logos/databricks-logo.png";
import AWS from "../../assets/company_logos/aws-logo.png";
import Azure from "../../assets/company_logos/azure-logo.png";
import Blueprism from "../../assets/company_logos/blueprism-logo.png";
import Katalon from "../../assets/company_logos/katalon-logo.png";
import Salesforce from "../../assets/company_logos/salesforce-logo.png";
import SnowflakeLogo from "../../assets/company_logos/snowflake-logo.png";
import Tricentis from "../../assets/company_logos/tricentis-logo.png";
import Uipath from "../../assets/company_logos/uipath-logo.png";

const COLORS = {
    primary: "#4E4FEB",
    accent: "#068FFF",
    neutral: "#EEEEEE",
};

const items = [
    {
        date: "2023",
        title: "Started M.S. in CS",
        subtitle: "UTA",
        description: "Focused on cloud computing, big data pipelines, and ML systems.",
        tags: ["Cloud", "Spark", "ML"],
        Icon: Database,
    },
    {
        date: "2024",
        title: "Our Vision",
        subtitle: "Accessible innovation for all",
        description:
            "We integrate people, processes and technology with unparalleled expertise. Our community of innovative professionals consistently breaks through technological barriers to deliver groundbreaking solutions. Through our comprehensive services, we enable seamless technological integration that drives your business forward.",
        tags: [],
        Icon: BarChart3,
    },
    {
        date: "2026",
        title: "Research + deployments",
        subtitle: "MLOps",
        description: "Experiment tracking, model serving, and scalable inference.",
        tags: ["Docker", "Kubernetes", "CI/CD"],
        Icon: Server,
    },
];

export default function BentoPortfolio() {
    const MAPBOX_TOKEN = "YOUR_MAPBOX_ACCESS_TOKEN";
    const mapUrl = `https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/-96.8,32.7,10,0/600x600?access_token=${MAPBOX_TOKEN}`;

    const cardFx =
        "group shadow-xl hover:shadow-2xl ring-1 ring-black/5 " +
        "transform-gpu transition-all duration-300 " +
        "hover:-translate-y-3 hover:scale-[1.05] " +
        "hover:rotate-x-[2deg] hover:rotate-y-[-2deg]";

    return (
        <div className="min-h-screen p-4 md:p-8 font-sans bg-transparent">
            <div className="max-w-6xl mx-auto space-y-4">
                <div className="mb-8" />

                <div
                    className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-3 gap-4 h-full"
                    style={{ perspective: "1200px" }}
                >
                    {/* CARD 1: Collaboration partners */}
                    <div
                        className={`md:col-span-1 md:row-span-3 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden ${cardFx}`}
                        style={{ backgroundColor: COLORS.primary }}
                    >
                        <div className="z-10 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.02] group-hover:[text-shadow:0_4px_12px_rgba(0,0,0,0.18)]">
              <span
                  className="px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm"
                  style={{
                      backgroundColor: "rgba(238,238,238,0.22)",
                      color: "white",
                  }}
              >
                Collaboration partners
              </span>

                            <h3 className="text-3xl font-bold text-white mt-4 leading-tight">
                                Collaborating with industry leaders
                            </h3>

                            <p className="text-sm text-white/90 mt-3 max-w-xs">
                                Strong Point teams up with trusted partners to deliver secure, scalable solutions.
                            </p>
                            <img src={SnowflakeLogo} alt="Snowflake" className="w-full max-h-50 object-contain mx-auto" />
                            <img src={Google} alt="Google" className="w-full max-h-50 object-contain mx-auto" />
                            <img src={Databricks} alt="Databricks" className="w-full max-h-50 object-contain mx-auto" />
                            <img src={AWS} alt="AWS" className="w-full max-h-50 object-contain mx-auto" />
                            <img src={Azure} alt="Azure" className="w-full max-h-50 object-contain mx-auto" />
                            <img src={Blueprism} alt="Blueprism" className="w-full max-h-50 object-contain mx-auto" />

                            {/*<div className="mt-5  grid grid-cols-3 gap-3 bg-white/10 rounded-2xl px-4 py-3 backdrop-blur-sm text-center text-white/80 text-xs">*/}
                            {/*    */}
                            {/*    <span className="col-span-3">Partner logos currently hidden</span>*/}
                            {/*</div>*/}
                        </div>

                        <div className="z-10 mt-10 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.02] group_hover:[text-shadow:0_4px_12px_rgba(0,0,0,0.18)]">
                            <button
                                className="px-6 py-2 rounded-xl font-bold text-sm shadow-lg transition"
                                style={{ backgroundColor: COLORS.neutral, color: COLORS.primary }}
                            >
                                Collaborate
                            </button>
                        </div>

                        <div
                            className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full blur-2xl opacity-50"
                            style={{ backgroundColor: COLORS.accent }}
                        />
                    </div>

                    {/* CARD 2: Our Vision */}
                    <div
                        className={`md:col-span-2 md:row-span-2 rounded-3xl p-6 relative overflow-hidden ${cardFx} flex items-center justify-center`}
                        style={{ backgroundColor: COLORS.accent, color: "white" }}
                    >
                        <div className="w-full max-w-3xl space-y-6">
                            <div className="flex justify-between items-start transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.02] group_hover:[text-shadow:0_4px_12px_rgba(0,0,0,0.18)]">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={VisionLogo}
                                            alt="Vision"
                                            className="h-34 w-44 rounded-2xl bg-white/70 p-2"
                                            style={{
                                                boxShadow:
                                                    "0 10px 30px rgba(0,0,0,0.25), 0 0 32px rgba(6,143,255,0.45)",
                                            }}
                                        />
                                        <h3 className="text-4xl font-extrabold flex items-center gap-2">
                      <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-100 via-slate-50 to-white drop-shadow-sm">
                        Our
                      </span>
                                            <span className="px-4 py-2 rounded-2xl bg-[#eeeeeed9] text-[#5B4BFF] shadow-[0_10px_24px_rgba(0,0,0,0.25)]">
                        Vision
                      </span>
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-base font-semibold text-xl text-white">
                                        {items[1].description}
                                    </p>
                                </div>
                            </div>

                            {items[1].tags && items[1].tags.length > 0 && (
                                <div className="mt-4 flex gap-2 flex-wrap">
                                    {items[1].tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="text-xs font-bold px-2 py-1 rounded-md"
                                            style={{ backgroundColor: COLORS.neutral, color: COLORS.primary }}
                                        >
                      {tag}
                    </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* CARD 3: DEFINE */}
                    <div
                        className={`md:col-span-1 md:row-span-1 rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden ${cardFx}`}
                        style={{ backgroundColor: COLORS.neutral }}
                    >
                        <div
                            className="absolute inset-0 z-0"
                            style={{
                                backgroundImage:
                                    "linear-gradient(to right, rgba(78,79,235,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(78,79,235,0.35) 1px, transparent 1px)",
                                backgroundSize: "20px 30px",
                                WebkitMaskImage:
                                    "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
                                maskImage:
                                    "radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%)",
                            }}
                        />

                        <div className="space-y-2 z-10 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.02] group_hover:[text-shadow:0_4px_12px_rgba(0,0,0,0.18)]">
                            <h4 className="text-4xl font-extrabold" style={{ color: COLORS.primary }}>
                                DEFINE
                            </h4>
                            <h5 className="text-xl font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>
                                Tomorrow
                            </h5>
                            <p className="text-md leading-relaxed" style={{ color: "rgba(0,0,0,0.65)" }}>
                                We embrace your vision, define and engineer it to success with a fail-proof
                                digital roadmap in place.
                            </p>
                        </div>
                    </div>

            {/* CARD 4: Research + deployments */}
            <div
                className={`md:col-span-1 md:row-span-1 rounded-3xl p-5 flex flex-col justify-between ${cardFx}`}
                style={{ backgroundColor: "#ffffff" }}
            >
                <div className="space-y-3 transition-transform duration-300 group-hover:-translate-y-1 group_hover:scale-[1.02]">
                    <span className="text-xs font-semibold text-gray-500">2026</span>
                    <div className="leading-none">
                        <div className="text-4xl font-black tracking-tight" style={{ color: "#5B4BFF" }}>
                            ACCELERATE
                        </div>
                        <div className="text-3xl font-extrabold text-gray-900 mt-1">AI</div>
                    </div>
                    <p className="text-lg font-bold text-gray-900 leading-snug">
                        Fast-tracking innovation through artificial intelligence
                    </p>
                    <p className="text-sm text-gray-700 leading-snug">
                        MLOps, responsible AI, and rapid delivery for business impact.
                    </p>
                </div>
            </div>

                    {/* CARD 5: Brand strip */}
                    <div
                        className={`md:col-span-2 md:row-span-1 rounded-3xl p-6 flex items-center justify-between relative overflow-hidden ${cardFx}`}
                        style={{ backgroundColor: COLORS.neutral }}
                    >
                        <div
                            className="absolute inset-0 z-0 pointer-events-none"
                            style={{
                                background: "#ffffff",
                                backgroundImage: `
                  radial-gradient(
                    circle at top center,
                    rgba(70, 130, 180, 0.5),
                    transparent 70%
                  )
                `,
                                filter: "blur(80px)",
                                backgroundRepeat: "no-repeat",
                            }}
                        />
                        <div
                            className="absolute inset-0 z-0 pointer-events-none"
                            style={{
                                backgroundImage: `
                  repeating-linear-gradient(22.5deg, transparent, transparent 2px, rgba(75, 85, 99, 0.08) 2px, rgba(75, 85, 99, 0.08) 3px, transparent 3px, transparent 8px),
                  repeating-linear-gradient(67.5deg, transparent, transparent 2px, rgba(107, 114, 128, 0.07) 2px, rgba(107, 114, 128, 0.07) 3px, transparent 3px, transparent 8px),
                  repeating-linear-gradient(112.5deg, transparent, transparent 2px, rgba(55, 65, 81, 0.06) 2px, rgba(55, 65, 81, 0.06) 3px, transparent 3px, transparent 8px),
                  repeating-linear-gradient(157.5deg, transparent, transparent 2px, rgba(31, 41, 55, 0.05) 2px, rgba(31, 41, 55, 0.05) 3px, transparent 3px, transparent 8px)
                `,
                                backgroundBlendMode: "screen",
                                opacity: 1,
                            }}
                        />
                        <div className="flex items-center transition-transform duration-300 group-hover:-translate-y-1 group_hover:scale-[1.02] group_hover:[text-shadow:0_4px_12px_rgba(0,0,0,0.18)] z-10">
                            <img
                                src={Logo}
                                alt="Alight Technologies"
                                className="h-40 w-auto drop-shadow"
                            />
                        </div>

                        <div className="text-left transition-transform duration-300 group-hover:-translate-y-1 group_hover:scale-[1.02] group_hover:[text-shadow:0_4px_12px_rgba(0,0,0,0.18)] z-10">
                            <h4 className="font-bold text-lg" style={{ color: COLORS.primary }}>
                                Think Tomorrow
                                <br />
                                Think Strong Point
                            </h4>
                            <p className="text-sm" style={{ color: "rgba(0,0,0,0.55)" }}>
                                Envision Future with Technology
                            </p>
                        </div>
                    </div>

                    {/* CARD 6: Map */}
                    <div
                        className={`md:col-span-1 md:row-span-1 rounded-3xl p-4 relative overflow-hidden ${cardFx}`}
                        style={{ backgroundColor: COLORS.accent }}
                    >
                        <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                                backgroundImage: `url('${mapUrl}')`,
                                opacity: 0.25,
                            }}
                        />

                        <div className="relative z-10 flex flex-col gap-3 text-white">
                            <div className="flex items-center gap-2 text-sm font-semibold">
                                <MapPin className="w-4 h-4" style={{ color: COLORS.neutral }} />
                                <span>Naperville, IL</span>
                            </div>

                            <div className="text-white/90 text-[11px] leading-relaxed space-y-0.5">
                                <p className="font-bold text-white">Global Headquarters</p>
                                <p>3935 Highknob Circle, Naperville, IL 60564</p>
                            </div>

                            <div className="text-white/90 text-[11px] leading-relaxed space-y-0.5">
                                <p className="font-bold text-white">India Headquarters</p>
                                <p>Corporate Annexe,
                                    8th Floor, #802, Sonawala Lane,
                                    Goregoan East, Mumbai 400063</p>
                            </div>

                            <div className="text-white/90 text-[11px] flex items-center gap-2">
                                <span className="font-semibold text-white">Email:</span>
                                <a href="mailto:info@strongpoint.digital" className="underline text-white">info@strongpoint.digital</a>
                            </div>

                            <div className="flex items-center gap-3 text-white/90 text-[13px]">
                                <Twitter className="w-4 h-4" />
                                <Linkedin className="w-4 h-4" />
                                <Instagram className="w-4 h-4" />
                                <Facebook className="w-4 h-4" />
                                <MessageCircle className="w-4 h-4" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
