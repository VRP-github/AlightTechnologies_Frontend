import React, { useState } from 'react';
import Logo from '../assets/logo.png';
import { Link, useLocation } from 'react-router-dom';

function Footer({ theme }) {
    const isDark = theme === 'dark';
    const location = useLocation();
    
    const [openSection, setOpenSection] = useState(null);

    const toggleSection = (section) => {
        setOpenSection(openSection === section ? null : section);
    };

    const handleLinkClick = (path, hash) => {
        if (hash) {
            const element = document.getElementById(hash.replace('#', ''));
            if (element) {
                 setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            }
            return;
        }
        if (path === location.pathname) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            window.scrollTo(0, 0);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Standard Link Section
    const FooterSection = ({ title, links }) => (
        <div className="border-b sm:border-none border-gray-200 dark:border-gray-800 last:border-0">
            <button 
                onClick={() => toggleSection(title)}
                className="flex items-center justify-between w-full py-4 sm:py-0 text-left group"
            >
                <h6 className={`text-xs font-bold uppercase tracking-[0.2em] transition-colors ${isDark ? 'text-gray-400 group-hover:text-white' : 'text-gray-500 group-hover:text-black'}`}>
                    {title}
                </h6>
                <span className={`sm:hidden transform transition-transform duration-300 ${openSection === title ? 'rotate-180' : ''} ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
            </button>

            <div className={`overflow-hidden transition-all duration-300 ease-in-out sm:max-h-none sm:opacity-100 sm:mt-4 ${openSection === title ? 'max-h-60 opacity-100 mb-4' : 'max-h-0 opacity-0 sm:block'}`}>
                <div className={`flex flex-col gap-3 text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {links.map((link) => (
                        <Link 
                            key={link.to} 
                            to={link.to} 
                            onClick={() => handleLinkClick(link.path, link.hash)} 
                            className={`transition-colors duration-200 ${isDark ? 'hover:text-white' : 'hover:text-[#4E4FEB]'}`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );

    // Custom Section for Content (Address, etc.)
    const FooterContentSection = ({ title, children }) => (
        <div className="border-b sm:border-none border-gray-200 dark:border-gray-800 last:border-0">
             <button
                onClick={() => toggleSection(title)}
                className="flex items-center justify-between w-full py-4 sm:py-0 text-left group"
            >
                <h6 className={`text-xs font-bold uppercase tracking-[0.2em] transition-colors ${isDark ? 'text-gray-400 group-hover:text-white' : 'text-gray-500 group-hover:text-black'}`}>
                    {title}
                </h6>
                 <span className={`sm:hidden transform transition-transform duration-300 ${openSection === title ? 'rotate-180' : ''} ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
            </button>
             <div className={`overflow-hidden transition-all duration-300 ease-in-out sm:max-h-none sm:opacity-100 sm:mt-4 ${openSection === title ? 'max-h-96 opacity-100 mb-4' : 'max-h-0 opacity-0 sm:block'}`}>
                <div className={`flex flex-col gap-3 text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {children}
                </div>
            </div>
        </div>
    );

    return (
        <footer className={`w-full border-t transition-colors duration-300 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'}`}>
            
            <div className="mx-auto max-w-7xl px-6 pt-12 pb-8">
                
                {/* Grid Layout:
                   - Mobile: 1 Column
                   - iPad (md): 1 Column (Brand top, Links bottom)
                   - Desktop (lg): 5 Columns side-by-side
                */}
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-12">
                    
                    {/* BRAND COLUMN */}
                    <div className="flex flex-col gap-2 lg:col-span-1">
                        <Link to="/" onClick={scrollToTop} className="inline-block">
                            {/* REMOVED md:-ml-12 to fix cutting off on iPad */}
                            <img src={Logo} alt="Alight Technologies" className="h-24 md:h-35 w-auto object-contain -ml-2" />
                        </Link>
                        
                        {/* REMOVED md:-ml-12 to fix cutting off on iPad */}
                        <div className="flex flex-col items-start gap-4 -mt-7 -ml-2 w-fit">
                            <a 
                                href="mailto:info@strongpoint.digital" 
                                className={`flex items-center gap-2 text-sm font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-[#4E4FEB]'}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                                </svg>
                                <span>info@strongpoint.digital</span>
                            </a>

                            <div className="w-full flex justify-center pr-6">
                                <a
                                    href="https://www.linkedin.com/company/strong-point-digital/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`transition-transform hover:scale-110 ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-400 hover:text-[#0077b5]'}`}
                                    aria-label="LinkedIn"
                                >
                                    <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M4.98 3.5c0 1.38-1.14 2.5-2.54 2.5S0 4.88 0 3.5 1.14 1 2.44 1s2.54 1.12 2.54 2.5ZM.24 23.5h4.32V7.96H.24V23.5Zm7.68-15.54h4.14v2.13h.06c.58-1.1 2-2.26 4.12-2.26 4.4 0 5.21 2.9 5.21 6.67v8h-4.32v-7.1c0-1.69-.03-3.86-2.35-3.86-2.35 0-2.71 1.83-2.71 3.73v7.23H7.92V7.96Z" />
                                    </svg>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* DYNAMIC SECTIONS */}
                    <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
                        <FooterSection 
                            title="Who we are" 
                            links={[
                                { label: "About Us", to: "/about", path: "/about", hash: null },
                                { label: "Introduction", to: "/about#intro", path: "/about", hash: "#intro" },
                                { label: "Our Vision", to: "/about#vision", path: "/about", hash: "#vision" },
                                { label: "Our Offices", to: "/about#offices", path: "/about", hash: "#offices" },
                                { label: "Who we are", to: "/about#who-we-are", path: "/about", hash: "#who-we-are" },
                            ]} 
                        />
                        <FooterSection 
                            title="What we do" 
                            links={[
                                { label: "Services", to: "/services", path: "/services", hash: null },
                                { label: "Professional Services", to: "/services#pro", path: "/services", hash: "#pro" },
                                { label: "App Modernization", to: "/services#apps", path: "/services", hash: "#apps" },
                                { label: "Cloud Migration", to: "/services#cloud", path: "/services", hash: "#cloud" },
                                {label: "Enterprise Data Modernization", to: "/services#data", path: "/services", hash: "#data" },
                            ]}
                        />
                        <FooterSection 
                            title="Quick Links" 
                            links={[
                                { label: "Careers", to: "/careers", path: "/careers", hash: null },
                                { label: "Contact Us", to: "/contact", path: "/contact", hash: null },
                            ]} 
                        />
                        
                        <FooterContentSection title="Locations">
                            <div className="flex flex-col gap-6 mt-1">
                                <div>
                                    <h4 className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        Headquarters
                                        <span className="block h-0.5 w-8 bg-[#4E4FEB] mt-1.5 rounded-full"></span>
                                    </h4>
                                    <p className="leading-relaxed opacity-90">
                                        1601 Bond St.<br />
                                        Suite 205<br />
                                        Naperville, IL 60563
                                    </p>
                                </div>

                                <div>
                                    <h4 className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        Our Branches
                                        <span className="block h-0.5 w-8 bg-[#4E4FEB] mt-1.5 rounded-full"></span>
                                    </h4>
                                    <p className="leading-relaxed opacity-90">
                                        Chicago, IL | Calgary, AB | London, UK | Dubai, UAE | Mumbai, IN 
                                    </p>
                                </div>
                            </div>
                        </FooterContentSection>

                    </div>
                </div>
            </div>

            {/* BOTTOM BAR */}
            <div className={`border-t py-6 ${isDark ? 'border-slate-800 bg-black/20' : 'border-gray-100 bg-gray-50/50'}`}>
                <div className="mx-auto max-w-7xl px-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-center md:justify-start">
                    
                    <div className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        <span className="font-semibold">Strong Point</span>
                        <span className="mx-2">|</span>
                        © 2026 All Rights Reserved
                    </div>

                </div>
            </div>
        </footer>
    );
}

export default Footer;