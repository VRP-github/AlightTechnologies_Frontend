import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from "../assets/logo.png";
import { useAuth } from '../context/AuthContext';

export default function Navigation({ theme }) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [activeMobileSubMenu, setActiveMobileSubMenu] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const { isAuthenticated, user, logout } = useAuth();

    const getInitials = () => {
        if (user?.firstName && user?.lastName) return `${user.firstName[0]}${user.lastName[0]}`;
        if (user?.displayName) return user.displayName.slice(0, 2).toUpperCase();
        if (user?.username) return user.username.slice(0, 2).toUpperCase();
        if (user?.email) return user.email.slice(0, 2).toUpperCase();
        return "SP";
    };

    const getUserName = () => {
        if (user?.firstName || user?.lastName) return `${user.firstName || ''} ${user.lastName || ''}`.trim();
        return user?.displayName || user?.username || user?.email || 'Guest User';
    };

    const handleLogout = async () => {
        if (logout) await logout();
        setIsProfileOpen(false);
        navigate('/hr-login');
    };

    const handleLinkClick = (path, hash) => {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);

        if (hash) {
            if (path === '/about') {
                setTimeout(() => {
                    const element = document.getElementById(hash.replace('#', ''));
                    if(element) {
                        const headerOffset = 100;
                        const elementPosition = element.getBoundingClientRect().top;
                        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                        window.scrollTo({
                            top: offsetPosition,
                            behavior: "smooth"
                        });
                    }
                }, 100);
            }
            return;
        }

        if (path === '/about' && location.pathname === '/about') {
            window.location.reload();
            return;
        }

        window.scrollTo(0, 0);
    };

    const toggleMobileSubMenu = (e, label) => {
        e.stopPropagation(); 
        setActiveMobileSubMenu(activeMobileSubMenu === label ? null : label);
    };

    const publicNavLinks = [
        { label: "Home", href: "/" },
        {
            label: "About",
            href: "/about",
            subItems: [
                { label: "Introduction", href: "#intro" },
                { label: "Our Vision", href: "#vision" },
                { label: "Our Offices", href: "#offices" }, 
                { label: "Who We Are", href: "#who-we-are" }, 
            ],
        },
        {
            label: "Services",
            href: "/services",
            subItems: [
                { label: "Pro Services", href: "#pro" },
                { label: "App Modernization", href: "#apps" },
                { label: "Cloud Migration", href: "#cloud" },
                { label: "Ent Data Modernization", href: "#data" },
            ],
        },
        { label: "Careers", href: "/careers" },
        { label: "Contact", href: "/contact" }
    ];

    const portalNavLinks = [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Job Listings", href: "/job-listings" },
        { label: "QR Codes", href: "/qr-code" },
        { label: "Applicants", href: "/applicants" }
    ];

    const portalRoutes = ['/dashboard', '/job-listings', '/qr-code', '/applicants', '/profile_setting', '/settings', '/jobs', '/qr-codes', '/portal', '/add-new-job', '/qr-request'];
    const isPortalRoute = portalRoutes.some(route => location.pathname.startsWith(route));

    const navLinks = (isAuthenticated && isPortalRoute) ? portalNavLinks : publicNavLinks;

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY >= 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);

    useEffect(() => {
        const closeProfileDropdown = (e) => {
            if (isProfileOpen && !e.target.closest('#profile-menu')) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', closeProfileDropdown);
        return () => document.removeEventListener('mousedown', closeProfileDropdown);
    }, [isProfileOpen]);

    const isDark = theme === "dark";
    
    const navShellClasses = scrolled || isMobileMenuOpen
        ? (isDark 
            ? "bg-black/80 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/5" 
            : "bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm") 
        : "bg-transparent border-transparent";

    const textColor = scrolled || isMobileMenuOpen
        ? (isDark ? "text-slate-100" : "text-slate-700")
        : "text-slate-100"; 

    const hoverPill = isDark 
        ? "hover:bg-white/10 hover:text-white" 
        : (scrolled ? "hover:bg-slate-100 hover:text-slate-900" : "hover:bg-white/10 hover:text-white");

    const dropdownClasses = isDark 
        ? "bg-[#0a0a0a]/95 border border-white/10 text-slate-300 shadow-2xl shadow-black/50" 
        : "bg-white/95 border border-slate-100 text-slate-600 shadow-xl shadow-slate-200/50";

    return (
        <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${navShellClasses}`}>
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

                <Link to="/" className="flex items-center gap-2 z-50 relative group" onClick={() => handleLinkClick("/", null)}>
                    <img src={Logo} alt="Strong Point" className="h-26 pt-3 md:h-35 w-auto object-contain transition-transform duration-300 group-hover:scale-105" />
                </Link>

                <div className={`hidden md:flex items-center gap-1 font-medium text-[15px] transition-colors ${textColor}`}>
                    {navLinks.map((link) => (
                        <div key={link.label} className="relative group px-1">
                            {link.subItems ? (
                                <>
                                    <button className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-300 ${hoverPill}`}>
                                        <Link to={link.href} onClick={() => handleLinkClick(link.href, null)}>
                                            {link.label}
                                        </Link>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-70 group-hover:rotate-180 transition-transform duration-300">
                                            <polyline points="6 9 12 15 18 9" />
                                        </svg>
                                    </button>
                                    
                                    <div className={`absolute top-full left-0 pt-4 opacity-0 invisible translate-y-2 group-hover:translate-y-0 group-hover:opacity-100 group-hover:visible transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]`}>
                                        <div className={`min-w-[240px] rounded-2xl backdrop-blur-3xl p-2 ${dropdownClasses}`}>
                                            <ul className="flex flex-col gap-1">
                                                {link.subItems.map((item) => (
                                                    <li key={item.label}>
                                                        <Link
                                                            to={`${link.href}${item.href}`}
                                                            onClick={() => handleLinkClick(link.href, item.href)}
                                                            className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${isDark ? "hover:bg-white/10 hover:text-white" : "hover:bg-slate-50 hover:text-[#4E4FEB]"}`}
                                                        >
                                                            {item.label}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <Link
                                    to={link.href}
                                    onClick={() => handleLinkClick(link.href, null)}
                                    className={`block px-4 py-2 rounded-full transition-all duration-300 ${hoverPill}`}
                                >
                                    {link.label}
                                </Link>
                            )}
                        </div>
                    ))}
                </div>

                <div className="hidden md:flex items-center gap-4">
                    {!isAuthenticated ? (
                        <Link
                            to="/contact"
                            onClick={() => handleLinkClick("/contact", null)}
                            className={`px-6 py-2.5 text-sm font-semibold text-white rounded-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(78,79,235,0.4)] ${isDark ? "bg-[#4E4FEB] hover:bg-[#5f60ff]" : "bg-[#1E56A0] hover:bg-[#254ea8]"} shadow-lg shadow-blue-900/20`}
                        >
                            Contact Us
                        </Link>
                    ) : (
                        <>
                            {!isPortalRoute && (
                                <Link
                                    to="/dashboard"
                                    onClick={() => handleLinkClick("/dashboard", null)}
                                    className={`px-6 py-2.5 text-sm font-semibold text-white rounded-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(78,79,235,0.4)] ${isDark ? "bg-[#4E4FEB] hover:bg-[#5f60ff]" : "bg-[#1E56A0] hover:bg-[#254ea8]"} shadow-lg shadow-blue-900/20`}
                                >
                                    Go to Portal
                                </Link>
                            )}

                            <div className="relative" id="profile-menu">
                                <button
                                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                                    className="flex items-center gap-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-all rounded-full pl-2 pr-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#4E4FEB]"
                                >
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#4E4FEB] to-blue-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                        {getInitials()}
                                    </div>
                                    <div className="text-left hidden sm:block">
                                        <p className="text-sm font-semibold text-gray-200 leading-none">
                                            {getUserName()}
                                        </p>
                                    </div>
                                    <svg className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-3 w-64 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 overflow-hidden transform origin-top-right transition-all">
                                        <div className="px-5 py-4 border-b border-gray-700 bg-gray-800/50">
                                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Signed in as</p>
                                            <p className="text-sm font-bold text-white truncate" title={user?.email}>
                                                {user?.email || 'guest@strongpoint.digital'}
                                            </p>
                                        </div>
                                        <div className="p-2">
                                            <Link to="/profile_setting" onClick={() => setIsProfileOpen(false)} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                                Profile
                                            </Link>
                                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors group">
                                                Sign Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>

                <div className="md:hidden z-50">
                    <button 
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className={`p-2 rounded-full transition-colors ${textColor} ${isDark ? "hover:bg-white/10" : "hover:bg-black/5"}`}
                    >
                        {isMobileMenuOpen ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="4" y1="12" x2="20" y2="12"></line>
                                <line x1="4" y1="6" x2="20" y2="6"></line>
                                <line x1="4" y1="18" x2="20" y2="18"></line>
                            </svg>
                        )}
                    </button>
                </div>

                <div className={`absolute top-[80px] left-0 w-full h-[calc(100vh-80px)] overflow-y-auto transition-all duration-300 ease-in-out md:hidden ${isMobileMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'} ${isDark ? "bg-black/90 backdrop-blur-xl border-t border-white/10" : "bg-white/90 backdrop-blur-xl border-t border-slate-100"}`}>
                    <div className={`flex flex-col px-6 py-6 gap-2 ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                        {navLinks.map((link) => (
                            <div key={link.label} className="border-b border-white/5 dark:border-white/5 last:border-0">
                                {link.subItems ? (
                                    <div className="py-2">
                                        <div className="flex justify-between items-center group">
                                            <Link 
                                                to={link.href}
                                                onClick={() => handleLinkClick(link.href, null)}
                                                className="py-3 flex-grow font-semibold text-xl group-hover:text-[#4E4FEB] transition-colors"
                                            >
                                                {link.label}
                                            </Link>

                                            <div 
                                                onClick={(e) => toggleMobileSubMenu(e, link.label)}
                                                className="py-3 pl-6 cursor-pointer"
                                            >
                                                <div className={`p-1.5 rounded-full border transition-all duration-300 ${activeMobileSubMenu === link.label ? 'rotate-180 bg-[#4E4FEB] border-[#4E4FEB] text-white shadow-lg shadow-[#4E4FEB]/30' : 'border-current opacity-40'}`}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="6 9 12 15 18 9" />
                                                    </svg>
                                                </div>
                                            </div>
                                        </div>

                                        <div className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${activeMobileSubMenu === link.label ? 'max-h-[500px] opacity-100 mt-2 mb-4' : 'max-h-0 opacity-0'}`}>
                                            <div className={`rounded-2xl p-2 border ${isDark ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"}`}>
                                                <ul className="flex flex-col gap-1">
                                                    {link.subItems.map((item) => (
                                                        <li key={item.label}>
                                                            <Link
                                                                to={`${link.href}${item.href}`}
                                                                onClick={() => handleLinkClick(link.href, item.href)}
                                                                className={`flex items-center gap-3 py-3 px-4 rounded-xl transition-all active:scale-95 ${
                                                                    isDark 
                                                                    ? "text-slate-300 hover:bg-white/10 hover:text-white active:bg-white/10" 
                                                                    : "text-slate-600 hover:bg-white hover:shadow-sm hover:text-[#4E4FEB] active:bg-white"
                                                                }`}
                                                            >
                                                                <span className={`w-1.5 h-1.5 rounded-full transition-colors ${isDark ? "bg-white/30 group-hover:bg-white" : "bg-slate-300 group-hover:bg-[#4E4FEB]"}`}></span>
                                                                <span className="text-sm font-medium">{item.label}</span>
                                                            </Link>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <Link
                                        to={link.href}
                                        onClick={() => handleLinkClick(link.href, null)}
                                        className="block py-5 font-semibold text-xl hover:text-[#4E4FEB] transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                )}
                            </div>
                        ))}

                        {!isAuthenticated ? (
                            <div className="mt-8 flex flex-col gap-4">
                                <Link
                                    to="/contact"
                                    onClick={() => handleLinkClick("/contact", null)}
                                    className="w-full text-center py-4 text-base font-bold text-white bg-[#4E4FEB] hover:bg-[#3d3edb] rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                                >
                                    Contact Us
                                </Link>
                            </div>
                        ) : (
                            <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6">
                                {!isPortalRoute && (
                                    <Link
                                        to="/dashboard"
                                        onClick={() => handleLinkClick("/dashboard", null)}
                                        className="w-full text-center py-4 text-base font-bold text-white bg-[#4E4FEB] hover:bg-[#3d3edb] rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                                    >
                                        Go to Portal
                                    </Link>
                                )}
                                <Link
                                    to="/dashboard"
                                    onClick={() => handleLinkClick("/dashboard", null)}
                                    className={`w-full text-center py-3 text-base font-medium rounded-xl transition-all ${isDark ? "text-slate-300 hover:bg-white/10" : "text-slate-600 hover:bg-slate-100"}`}
                                >
                                    Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-center py-3 text-base font-bold text-red-500 rounded-xl hover:bg-red-500/10 transition-all"
                                >
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
