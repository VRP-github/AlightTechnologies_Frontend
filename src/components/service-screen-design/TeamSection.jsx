import React from 'react';
import { motion } from 'framer-motion';
import Cooper from '../../assets/cooper.jpg';
import Edith from '../../assets/Edith.jpg';
import Glen from '../../assets/Glen.jpg';
import Denise from '../../assets/Denise.jpg';
import BlurText from "../design/BlurText.jsx";
import Teams from '../../assets/teams.png';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: "easeOut" }
    }
};


const SocialIcon = ({ type }) => {
    const iconClasses = "w-4 h-4 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors duration-200";
    // Simple SVG paths (same as before)
    const icons = {
        facebook: (
            <svg className={iconClasses} fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" /></svg>
        ),
        twitter: (
            <svg className={iconClasses} fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" /></svg>
        ),
        instagram: (
            <svg className={iconClasses} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
        )
    };

    // Add a small hover bounce to icons
    return (
        <motion.div whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
            {icons[type]}
        </motion.div>
    );
};

const DotPattern = ({ isDark }) => (
    <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        className={`absolute -top-4 -left-4 z-0 fill-current ${isDark ? "text-blue-300/70" : "text-blue-600"}`}
    >
        <pattern id="dots" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" className={isDark ? "text-blue-400" : "text-blue-600"} />
        </pattern>
        <rect width="64" height="64" fill="url(#dots)" />
    </svg>
);

const TeamMember = ({ name, role, image, isDark }) => {
    const nameClass = isDark ? "text-white" : "text-[#0f172a]";
    const roleClass = isDark ? "text-slate-200" : "text-[#0f172a]";

    return (
        // Add itemVariants here so the parent can stagger this component
        <motion.div
            variants={itemVariants}
            className="flex flex-col items-center group cursor-pointer"
        >
            {/* Image Container */}
            <motion.div
                className="relative mb-6"
                whileHover={{ scale: 1.05 }} // Subtle zoom on hover
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
                {/* Decorative Dots */}
                <div className="absolute -top-6 -left-6 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <DotPattern isDark={isDark} />
                </div>
                <div className="absolute -top-6 -left-6 z-0 opacity-100 group-hover:opacity-0 transition-opacity duration-500">
                    <DotPattern isDark={isDark} />
                </div>

                {/* Profile Image */}
                <div className="relative z-10 w-48 h-48 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-sm">
                    <img
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                    />
                </div>

                {/* Removed corner arc decoration */}
             </motion.div>

            {/* Text Content */}
            <h3 className={`text-xl font-bold mb-1 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-300 ${nameClass}`}>{name}</h3>
            <p className={`text-sm mb-4 font-semibold leading-snug ${roleClass}`}>{role}</p>

            {/* Social Icons */}
            <div className="flex space-x-5 mt-2 transition-opacity">
                <SocialIcon type="facebook" />
                <SocialIcon type="twitter" />
                <SocialIcon type="instagram" />
            </div>
        </motion.div>
    );
};

const MeetOurTeam = ({ theme }) => {
    const isDark = theme === "dark";
    const themeClass = isDark ? "dark" : "";

    // Theme-driven colors to mirror ServiceSection logic
    const titleColor = isDark ? "#ffffff" : "#0f172a";
    const bodyColor = isDark ? "#cbd5e1" : "#1f2937"; // darker in light mode for better contrast
    const tagBg = isDark ? "rgba(255,255,255,0.1)" : "rgba(78,79,235,0.1)";
    const tagColor = isDark ? "#ffffff" : "#4E4FEB";
    const tagTextClass = isDark ? "text-white" : "text-[#0f172a]";
    const teamImageStyles = {
        filter: isDark ? "drop-shadow(0 20px 35px rgba(0,0,0,0.45))" : "drop-shadow(0 15px 30px rgba(0,0,0,0.18))"
    };

    const team = [
        { name: "Reginald Cooper", role: "AWS Engineer", image: Cooper },
        { name: "Edith Gregory", role: "Data Warehouse Testing Lead", image: Edith },
        { name: "Glen Walker", role: "Data Engineer", image: Glen },
        { name: "Denise Medina", role: "Software Engineer", image: Denise },
    ];

    return (
        <section className={`${themeClass} py-20 bg-transparent text-slate-900 dark:text-white font-sans overflow-hidden transition-colors duration-300`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header Section with Fade In */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mb-16 flex flex-col items-center gap-4 text-center"
                >
                     <span className="inline-flex h-8 items-center justify-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest backdrop-blur-md mb-6"
                           style={{ backgroundColor: tagBg, color: tagColor }}>
                                Our Team
                            </span>
                    <div
                        className={`mb-12 flex flex-col justify-center ${tagTextClass}`}
                    >
                        <BlurText
                            text="Meet Our Team"
                            delay={0}
                            animateBy="words"
                            direction="top"
                            className="text-4xl md:text-5xl font-bold leading-tight mb-6 text-center"
                            style={{ color: titleColor }}
                        />
                    </div>
                    <p className="text-lg max-w-2xl mx-auto leading-relaxed" style={{ color: bodyColor }}>
                        There are many variations of passages of Lorem Ipsum available
                        but the majority have suffered alteration in some form.
                    </p>
                </motion.div>

                {/*/!* Teams Illustration *!/*/}
                {/*<div className="flex justify-center mb-12">*/}
                {/*    <img*/}
                {/*        src={Teams}*/}
                {/*        alt="Our team illustration"*/}
                {/*        className="h-20 w-20"*/}
                {/*        style={teamImageStyles}*/}
                {/*    />*/}
                {/*</div>*/}

                 {/* Grid Section with Staggered Children */}
                 <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                >
                    {team.map((member, index) => (
                        <TeamMember
                            key={index}
                            name={member.name}
                            role={member.role}
                            image={member.image}
                            isDark={isDark}
                        />
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default MeetOurTeam;

