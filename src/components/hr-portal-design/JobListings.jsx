import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import DOMPurify from 'dompurify';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronDown, Filter, Plus, MapPin, Calendar, Briefcase, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X, Trash2 } from 'lucide-react';
import { useJobContext } from './JobContext';
import { apiUrl } from '../../services/apiConfig';

const formatJobType = (value) => {
    if (!value) return 'Not specified';
    return value.replace(/_/g, ' ').replace(/\b\w/g, character => character.toUpperCase());
};

const formatSalary = (value) => {
    if (value === null || value === undefined || value === '') return null;
    return `$${Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
};

const RichText = ({ content }) => (
    <div
        className="whitespace-pre-line break-words text-sm leading-7 text-gray-300 [&_a]:text-[#8d91ff] [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_li]:ml-5 [&_li]:list-disc [&_ol]:list-decimal [&_p]:mb-3"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content || '') }}
    />
);

const JobDetailsModal = ({ job, onClose }) => {
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    if (!job) return null;

    const summary = job.excerpt || job.job_short_description;
    const requirements = job.job_requirements || job.job_responsibilities;
    const minSalary = formatSalary(job.min_salary);
    const maxSalary = formatSalary(job.max_salary);
    const salary = minSalary || maxSalary
        ? `${minSalary || 'Not specified'} – ${maxSalary || 'Not specified'}`
        : 'Not specified';

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-details-title"
            onMouseDown={(event) => event.target === event.currentTarget && onClose()}
        >
            <div className="flex h-full w-full max-w-3xl flex-col overflow-hidden border-l border-gray-700 bg-gray-900 shadow-2xl animate-in slide-in-from-right duration-300">
                <div className="flex items-center justify-between border-b border-gray-700 bg-gray-800 px-6 py-4">
                    <div className="min-w-0 pr-4">
                        <h2 id="job-details-title" className="break-words text-xl font-bold text-white">
                            {job.job_title || 'Untitled Job'}
                        </h2>
                        <p className="mt-1 text-sm text-gray-400">
                            {job.company_name || 'Alight Technologies'} • ID: {job.job_id_number || `US${1000 + Number(job.job_listing_id || 0)}`} • Published {formatDateForModal(job.job_posting_date)}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close job details"
                        className="rounded-md p-1.5 text-gray-400 transition hover:bg-gray-700 hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="custom-scrollbar flex-1 space-y-8 overflow-y-auto p-6 text-gray-300">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[
                            ['Location', job.job_location || 'Not specified'],
                            ['Job type', formatJobType(job.job_work_type)],
                            ['Salary', salary],
                            ['Deadline', job.deadline || 'No deadline'],
                        ].map(([label, value]) => (
                            <div key={label} className="rounded-xl border border-gray-700 bg-gray-800 p-4">
                                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</p>
                                <p className="break-words text-sm font-medium text-white">{value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-8">
                        {[
                            ['Job summary', summary],
                            ['Job description', job.job_description],
                            ['Requirements / qualifications', requirements],
                            ['About the company', job.job_about_us],
                        ].map(([heading, content]) => content ? (
                            <section key={heading}>
                                <h3 className="mb-4 border-b border-gray-700 pb-2 text-lg font-bold text-white">{heading}</h3>
                                <RichText content={content} />
                            </section>
                        ) : null)}
                    </div>
                </div>

            </div>
        </div>
    );
};

const formatDateForModal = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const DeleteJobModal = ({ job, onCancel, onConfirm }) => {
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !isDeleting) onCancel();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [isDeleting, onCancel]);

    const handleConfirm = async () => {
        setIsDeleting(true);
        try {
            await onConfirm();
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-job-title"
            onMouseDown={(event) => event.target === event.currentTarget && !isDeleting && onCancel()}
        >
            <div className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="mb-5 flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                        <Trash2 className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 id="delete-job-title" className="text-lg font-bold text-white">Delete job listing?</h2>
                        <p className="mt-1 text-sm leading-6 text-gray-400">
                            This will deactivate <span className="font-semibold text-gray-200">{job?.job_title || 'this job'}</span>. It will remain in the database but no longer appear in active job listings.
                        </p>
                    </div>
                </div>
                <div className="flex justify-end gap-3 border-t border-gray-700 pt-5">
                    <button type="button" onClick={onCancel} disabled={isDeleting} className="rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-800 disabled:opacity-50">
                        Cancel
                    </button>
                    <button type="button" onClick={handleConfirm} disabled={isDeleting} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-wait disabled:opacity-60">
                        {isDeleting ? 'Deleting...' : 'Delete listing'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const JobListings = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const { localJobs, removeLocalJob } = useJobContext();
    const [loading, setLoading] = useState(true);
    const [selectedRows, setSelectedRows] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [jobToDelete, setJobToDelete] = useState(null);
    const [activeTab, setActiveTab] = useState('all');

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 300);
        return () => clearTimeout(handler);
    }, [searchQuery]);

    const [dateFilter, setDateFilter] = useState('all');
    const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
    const [showDateDropdown, setShowDateDropdown] = useState(false);
    const dateDropdownRef = useRef(null);

    const [selectedFilters, setSelectedFilters] = useState({
        status: [], category: [], type: [], location: []
    });
    const [showFilterPopover, setShowFilterPopover] = useState(false);
    const filterPopoverRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dateDropdownRef.current && !dateDropdownRef.current.contains(event.target)) setShowDateDropdown(false);
            if (filterPopoverRef.current && !filterPopoverRef.current.contains(event.target)) setShowFilterPopover(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const API_URL = apiUrl('/career/admin/job-listings/');

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const token = localStorage.getItem('wp_token');
                const response = await axios.get(API_URL, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });
                if (response.data && response.data.job_listings) setJobs(response.data.job_listings);
            } catch (error) {
                console.error("Error fetching job listings:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const toggleRowSelection = (jobId) => {
        setSelectedRows(prev => prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]);
    };

    const baseJobs = [...localJobs, ...jobs];
    const totalItems = baseJobs.length;
    const publishedItems = baseJobs.filter(job => job.is_active).length;
    const cornerstoneItems = baseJobs.filter(job => job.is_cornerstone).length;

    const extractLabels = (field) => {
        if (!field) return [];
        if (Array.isArray(field)) {
            return field.map(item => {
                if (item && typeof item === 'object') {
                    return item.name || item.label || item.value || item.title || '';
                }
                return String(item);
            }).filter(Boolean);
        }
        if (typeof field === 'string') {
            return field.split(',').map(s => s.trim()).filter(Boolean);
        }
        return [String(field)];
    };

    const filterOptions = useMemo(() => {
        const categories = new Set();
        const types = new Set();
        const locations = new Set();
        baseJobs.forEach(job => {
            extractLabels(job.job_category).forEach(c => categories.add(c));
            extractLabels(job.job_work_type).forEach(t => types.add(t));
            if (job.job_location) locations.add(job.job_location);
        });
        return {
            status: ['Open', 'Closed'],
            category: Array.from(categories).sort(),
            type: Array.from(types).sort(),
            location: Array.from(locations).sort(),
        };
    }, [baseJobs]);

    const displayJobs = useMemo(() => {
        return baseJobs.filter((job, index) => {
            if (index < 2) {
                console.log("--- BEFORE FORMATTING ---");
                console.log(`[${job.job_title}] Raw categories:`, job.job_category, `| Type:`, typeof job.job_category, `| isArray:`, Array.isArray(job.job_category));
                console.log(`[${job.job_title}] Raw types:`, job.job_work_type, `| Type:`, typeof job.job_work_type, `| isArray:`, Array.isArray(job.job_work_type));
            }

            const categories = extractLabels(job.job_category);
            const types = extractLabels(job.job_work_type);

            // Top-level listing tabs.
            if (activeTab === 'published' && !job.is_active) return false;
            if (activeTab === 'cornerstone' && !job.is_cornerstone) return false;

            // 1. Search Logic
            if (debouncedSearchQuery) {
                let match = false;
                
                try {
                    const regex = new RegExp(debouncedSearchQuery, 'i');
                    match = regex.test(job.job_title || '') || 
                            regex.test(String(job.job_id_number || `us${1000 + job.job_listing_id}`)) || 
                            regex.test(job.job_location || '') ||
                            categories.some(cat => regex.test(cat)) ||
                            types.some(t => regex.test(t));
                } catch {
                    const query = debouncedSearchQuery.toLowerCase();
                    match = (job.job_title || '').toLowerCase().includes(query) ||
                            String(job.job_id_number || `us${1000 + job.job_listing_id}`).toLowerCase().includes(query) ||
                            (job.job_location || '').toLowerCase().includes(query) ||
                            categories.some(cat => String(cat).toLowerCase().includes(query)) ||
                            types.some(t => String(t).toLowerCase().includes(query));
                }

                if (index < 2) {
                    console.log("--- AFTER FORMATTING / MATCHING ---");
                    console.log(`[${job.job_title}] Query:`, debouncedSearchQuery);
                    console.log(`[${job.job_title}] Extracted Categories:`, categories);
                    console.log(`[${job.job_title}] Extracted Types:`, types);
                    console.log(`[${job.job_title}] Match Result:`, match);
                }

                if (!match) return false;
            }

            // 2. Date Logic
            if (dateFilter !== 'all' && job.job_posting_date) {
                const jobDate = new Date(job.job_posting_date);
                const now = new Date();
                if (dateFilter === 'today') {
                    if (jobDate.toDateString() !== now.toDateString()) return false;
                } else if (dateFilter === '7days') {
                    const sevenDaysAgo = new Date();
                    sevenDaysAgo.setDate(now.getDate() - 7);
                    if (jobDate < sevenDaysAgo) return false;
                } else if (dateFilter === '30days') {
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(now.getDate() - 30);
                    if (jobDate < thirtyDaysAgo) return false;
                } else if (dateFilter === 'custom') {
                    if (customDateRange.start && new Date(customDateRange.start) > jobDate) return false;
                    if (customDateRange.end) {
                        const endDate = new Date(customDateRange.end);
                        endDate.setDate(endDate.getDate() + 1);
                        if (endDate <= jobDate) return false;
                    }
                }
            }

            // 3. Advanced Filters
            if (selectedFilters.status.length > 0) {
                const jobStatus = job.is_active ? 'Open' : 'Closed';
                if (!selectedFilters.status.includes(jobStatus)) return false;
            }
            if (selectedFilters.category.length > 0) {
                if (!categories.some(c => selectedFilters.category.includes(c))) return false;
            }
            if (selectedFilters.type.length > 0) {
                if (!types.some(t => selectedFilters.type.includes(t))) return false;
            }
            if (selectedFilters.location.length > 0) {
                if (!selectedFilters.location.includes(job.job_location)) return false;
            }

            return true;
        });
    }, [baseJobs, debouncedSearchQuery, dateFilter, customDateRange, selectedFilters, activeTab]);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const activeTotalItems = displayJobs.length;
    const totalPages = Math.max(1, Math.ceil(activeTotalItems / itemsPerPage));

    useEffect(() => {
        setCurrentPage(1);
    }, [displayJobs.length]);

    const paginatedJobs = displayJobs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) setCurrentPage(newPage);
    };

    const handleDeleteJob = async () => {
        if (!jobToDelete) return;
        const jobId = jobToDelete.job_listing_id;
        const isPersisted = Number.isInteger(Number(jobId)) && !String(jobId).startsWith('pending-');

        try {
            if (isPersisted) {
                const token = localStorage.getItem('wp_token');
                await axios.delete(apiUrl(`/career/admin/job-listings/${jobId}/`), {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });
            }
            setJobs(prev => prev.filter(job => job.job_listing_id !== jobId));
            removeLocalJob(jobId);
            setJobToDelete(null);
        } catch (error) {
            window.alert(error.response?.data?.detail || 'Unable to delete this job listing.');
        }
    };

    const getDateFilterLabel = () => {
        switch (dateFilter) {
            case 'today': return 'Today';
            case '7days': return 'Last 7 days';
            case '30days': return 'Last 30 days';
            case 'custom': return 'Custom range';
            default: return 'All dates';
        }
    };

    const activeFilterCount = Object.values(selectedFilters).reduce((acc, curr) => acc + curr.length, 0);

    const toggleAllRows = () => {
        if (selectedRows.length === displayJobs.length && displayJobs.length > 0) {
            setSelectedRows([]);
        } else {
            setSelectedRows(displayJobs.map(job => job.job_listing_id));
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }) + ' at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const getStatusInfo = (isActive) => {
        if (isActive) {
            return { label: 'OPEN', color: 'bg-green-500/20 text-green-400 border-transparent' };
        }
        // Fallback since API currently only returns is_active=True
        return { label: 'CLOSED', color: 'bg-gray-500/20 text-gray-400 border-transparent' };
    };

    return (
        <>
        <div className="min-h-screen bg-gray-900 font-sans text-gray-100 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto pt-24">
                
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        Job Listings
                    </h1>
                    <button onClick={() => navigate('/add-new-job')} className="bg-[#4E4FEB] hover:bg-[#3d3edb] hover:-translate-y-0.5 text-white font-bold py-2 px-5 rounded-full shadow-lg shadow-blue-900/20 transition-all flex items-center gap-2">
                        <Plus className="w-4 h-4 font-bold" />
                        Add new Job
                    </button>
                </div>

                {/* Filter tabs row */}
                <div className="flex items-center gap-3 mb-6 text-sm">
                    <button 
                        onClick={() => setActiveTab('all')}
                        className={`font-bold transition-colors ${activeTab === 'all' ? 'text-white' : 'text-gray-400 hover:text-gray-200'}`}
                    >
                        All <span className="text-gray-500 font-normal">({totalItems})</span>
                    </button>
                    <span className="text-gray-600">|</span>
                    <button 
                        onClick={() => setActiveTab('published')}
                        className={`font-bold transition-colors ${activeTab === 'published' ? 'text-white' : 'text-gray-400 hover:text-gray-200'}`}
                    >
                        Published <span className="text-gray-500 font-normal">({publishedItems})</span>
                    </button>
                    <span className="text-gray-600">|</span>
                    <button 
                        onClick={() => setActiveTab('cornerstone')}
                        className={`font-bold transition-colors ${activeTab === 'cornerstone' ? 'text-white' : 'text-gray-400 hover:text-gray-200'}`}
                    >
                        Cornerstone content <span className="text-gray-500 font-normal">({cornerstoneItems})</span>
                    </button>
                </div>

                <div className="relative z-10 bg-gray-800 rounded-2xl shadow-xl border border-gray-700 flex flex-col overflow-visible">
                    
                    {/* Toolbar Row */}
                    <div className="relative z-20 p-4 border-b border-gray-700 bg-gray-800 flex flex-col lg:flex-row justify-between items-center gap-4 text-sm">
                        
                        <div className="flex flex-wrap items-center gap-3 w-full lg:flex-1">
                            {/* Search Bar */}
                            <div className="relative w-full sm:w-80 lg:w-96">
                                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2 pointer-events-none mt-0.5" />
                                <input 
                                    type="text" 
                                    placeholder="Search by job title, ID, or location..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-gray-900 text-gray-300 border border-gray-600 rounded-md pl-9 pr-9 py-1.5 focus:outline-none focus:border-[#4E4FEB] focus:ring-1 focus:ring-[#4E4FEB] transition-colors"
                                />
                                {searchQuery && (
                                    <button 
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-2 top-2 p-0.5 text-gray-400 hover:text-white rounded-full hover:bg-gray-700 transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>

                            <div className="hidden sm:block w-px h-6 bg-gray-700 mx-1"></div>

                            {/* All dates dropdown */}
                            <div className="relative" ref={dateDropdownRef}>
                                <button 
                                    onClick={() => setShowDateDropdown(!showDateDropdown)}
                                    className="bg-gray-900 text-gray-300 border border-gray-600 rounded px-3 py-1.5 pr-8 focus:outline-none focus:border-[#4E4FEB] text-sm flex items-center min-w-[120px] transition-colors hover:bg-gray-800"
                                >
                                    <span className="truncate">{getDateFilterLabel()}</span>
                                    <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2.5" />
                                </button>
                                
                                {showDateDropdown && (
                                    <div className="absolute top-full left-0 mt-1 w-64 bg-gray-800 border border-gray-600 rounded-lg shadow-xl z-50 p-2 text-gray-300">
                                        <div className="flex flex-col gap-1">
                                            {['all', 'today', '7days', '30days', 'custom'].map(opt => {
                                                const labels = { all: 'All dates', today: 'Today', '7days': 'Last 7 days', '30days': 'Last 30 days', custom: 'Custom range' };
                                                return (
                                                    <button 
                                                        key={opt}
                                                        className={`text-left px-3 py-1.5 rounded text-sm hover:bg-gray-700 transition-colors ${dateFilter === opt ? 'bg-gray-700 text-white font-medium' : ''}`}
                                                        onClick={() => { setDateFilter(opt); if (opt !== 'custom') setShowDateDropdown(false); }}
                                                    >
                                                        {labels[opt]}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        {dateFilter === 'custom' && (
                                            <div className="mt-3 pt-3 border-t border-gray-700 flex flex-col gap-3 px-2">
                                                <div className="flex flex-col gap-1.5 text-xs">
                                                    <label className="text-gray-400">Start Date</label>
                                                    <input type="date" value={customDateRange.start} onChange={e => setCustomDateRange(prev => ({...prev, start: e.target.value}))} className="bg-gray-900 border border-gray-600 rounded p-1.5 text-gray-300 focus:outline-none focus:border-[#4E4FEB]" />
                                                </div>
                                                <div className="flex flex-col gap-1.5 text-xs">
                                                    <label className="text-gray-400">End Date</label>
                                                    <input type="date" value={customDateRange.end} onChange={e => setCustomDateRange(prev => ({...prev, end: e.target.value}))} className="bg-gray-900 border border-gray-600 rounded p-1.5 text-gray-300 focus:outline-none focus:border-[#4E4FEB]" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Filter Popover */}
                            <div className="relative" ref={filterPopoverRef}>
                                <button 
                                    onClick={() => setShowFilterPopover(!showFilterPopover)}
                                    className={`bg-transparent text-gray-300 px-3 py-1.5 rounded border transition-colors flex items-center gap-1.5 h-[34px] ${activeFilterCount > 0 ? 'border-[#4E4FEB] bg-[#4E4FEB]/10' : 'border-gray-600 hover:bg-gray-700'}`}
                                >
                                    <Filter className="w-3.5 h-3.5" />
                                    Filter
                                    {activeFilterCount > 0 && (
                                        <span className="bg-[#4E4FEB] text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1 font-bold">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </button>
                                
                                {showFilterPopover && (
                                    <div className="absolute top-full left-0 lg:right-0 lg:left-auto mt-1 w-80 max-h-[80vh] overflow-y-auto bg-gray-800 border border-gray-600 rounded-lg shadow-xl z-50 p-4 text-gray-300 text-sm">
                                        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-3">
                                            <h3 className="font-bold text-white">Filters</h3>
                                            <button 
                                                onClick={() => setSelectedFilters({ status: [], category: [], type: [], location: [] })}
                                                className="text-[#4E4FEB] hover:underline text-xs font-medium"
                                            >
                                                Clear all
                                            </button>
                                        </div>

                                        <div className="space-y-5">
                                            {Object.entries({
                                                'Status': { key: 'status', options: filterOptions.status },
                                                'Job Category': { key: 'category', options: filterOptions.category },
                                                'Job Type': { key: 'type', options: filterOptions.type },
                                                'Location': { key: 'location', options: filterOptions.location }
                                            }).map(([label, { key, options }]) => (
                                                <div key={label}>
                                                    <h4 className="font-semibold text-gray-400 mb-2.5 uppercase text-xs tracking-wider">{label}</h4>
                                                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                                                        {options.length === 0 ? <div className="text-xs text-gray-500 italic">No options</div> : options.map(opt => (
                                                            <label key={opt} className="flex items-start gap-2.5 cursor-pointer group">
                                                                <input 
                                                                    type="checkbox" 
                                                                    className="rounded bg-gray-900 border-gray-600 text-[#4E4FEB] focus:ring-[#4E4FEB] mt-0.5"
                                                                    checked={selectedFilters[key].includes(opt)}
                                                                    onChange={(e) => {
                                                                        setSelectedFilters(prev => ({
                                                                            ...prev,
                                                                            [key]: e.target.checked 
                                                                                ? [...prev[key], opt] 
                                                                                : prev[key].filter(x => x !== opt)
                                                                        }));
                                                                    }}
                                                                />
                                                                <span className="group-hover:text-white transition-colors leading-tight pt-0.5">{opt}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Pagination Controls */}
                        <div className="flex items-center gap-4 w-full lg:w-auto justify-end">
                            <span className="text-gray-400">{activeTotalItems} items</span>
                            <div className="flex items-center gap-1">
                                <button onClick={() => handlePageChange(1)} disabled={currentPage === 1} className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronsLeft className="w-4 h-4" />
                                </button>
                                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <div className="flex items-center gap-2 mx-2">
                                    <input 
                                        type="text" 
                                        value={currentPage} 
                                        readOnly 
                                        className="w-8 text-center bg-gray-900 border border-gray-600 rounded py-0.5 text-white text-sm focus:outline-none" 
                                    />
                                    <span className="text-gray-400">of {totalPages}</span>
                                </div>
                                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                                <button onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages} className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronsRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Table / List Area */}
                    {loading ? (
                        <div className="p-8 space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="animate-pulse flex items-center justify-between p-4 bg-gray-700/30 rounded-xl">
                                    <div className="flex items-center gap-4 w-full">
                                        <div className="w-5 h-5 bg-gray-600 rounded"></div>
                                        <div className="space-y-3 flex-1">
                                            <div className="h-4 bg-gray-600 rounded w-1/3"></div>
                                            <div className="h-3 bg-gray-600 rounded w-1/4"></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="overflow-x-auto hidden md:block">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-900/40 text-xs font-bold text-gray-400 uppercase border-b border-gray-700">
                                    <tr>
                                        <th className="py-3 px-4 w-10">
                                            <input 
                                                type="checkbox" 
                                                className="rounded bg-gray-900 border-gray-600 text-[#4E4FEB] focus:ring-[#4E4FEB]"
                                                checked={displayJobs.length > 0 && selectedRows.length === displayJobs.length}
                                                onChange={toggleAllRows}
                                            />
                                        </th>
                                        <th className="py-3 px-4">TITLE</th>
                                        <th className="py-3 px-4">JOB ID</th>
                                        <th className="py-3 px-4">STATUS</th>
                                        <th className="py-3 px-4">LOCATION</th>
                                        <th className="py-3 px-4">JOB CATEGORIES</th>
                                        <th className="py-3 px-4">JOB TYPES</th>
                                        <th className="py-3 px-4 text-right">DATE</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm divide-y divide-gray-700/50">
                                    {displayJobs.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="py-8 text-center text-gray-400">
                                                {debouncedSearchQuery ? `No jobs found matching '${debouncedSearchQuery}'` : 'No job listings found.'}
                                            </td>
                                        </tr>
                                    ) : paginatedJobs.map((job) => {
                                        const statusInfo = getStatusInfo(job.is_active);
                                        return (
                                            <tr key={job.job_listing_id} className="hover:bg-gray-700/40 transition-colors group">
                                                <td className="py-4 px-4 align-top">
                                                    <input 
                                                        type="checkbox" 
                                                        className="rounded bg-gray-900 border-gray-600 text-[#4E4FEB] focus:ring-[#4E4FEB] mt-1"
                                                        checked={selectedRows.includes(job.job_listing_id)}
                                                        onChange={() => toggleRowSelection(job.job_listing_id)}
                                                    />
                                                </td>
                                                <td className="py-4 px-4 align-top max-w-[200px]">
                                                    <button type="button" onClick={() => setSelectedJob(job)} className="text-left font-bold text-white hover:text-[#4E4FEB] transition-colors">
                                                        {job.job_title}
                                                    </button>
                                                    <div className="flex items-center gap-2 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-[#4E4FEB]">
                                                        <a href="#" onClick={(e) => { e.preventDefault(); navigate('/add-new-job', { state: { jobToEdit: job } }); }} className="hover:underline">Edit</a>
                                                        <span className="text-gray-600">|</span>
                                                        <button type="button" onClick={() => setJobToDelete(job)} className="text-red-400 hover:underline">Trash</button>
                                                        <span className="text-gray-600">|</span>
                                                        <button type="button" onClick={() => setSelectedJob(job)} className="hover:underline">View</button>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4 align-top text-gray-400 font-mono text-sm">
                                                    {/* Fake ID format for visual match, actual ID is numeric */}
                                                    {job.job_id_number || `US${1000 + job.job_listing_id}`}
                                                </td>
                                                <td className="py-4 px-4 align-top">
                                                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase ${statusInfo.color}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 align-top text-gray-300">
                                                    {job.job_location || 'Unspecified'}
                                                </td>
                                                <td className="py-4 px-4 align-top">
                                                    <a href="#" className="text-[#4E4FEB] hover:underline">
                                                        {job.job_category || 'N/A'}
                                                    </a>
                                                </td>
                                                <td className="py-4 px-4 align-top">
                                                    {job.job_work_type && (
                                                        <a href="#" className="text-[#4E4FEB] hover:underline">
                                                            {job.job_work_type}
                                                        </a>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 align-top text-right">
                                                    <div className="text-white font-medium mb-0.5">Published</div>
                                                    <div className="text-gray-500 text-xs">{formatDate(job.job_posting_date)}</div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Mobile Card Layout (visible only on small screens) */}
                    {!loading && displayJobs.length > 0 && (
                        <div className="md:hidden flex flex-col divide-y divide-gray-700/50">
                            {paginatedJobs.map((job) => {
                                const statusInfo = getStatusInfo(job.is_active);
                                return (
                                    <div key={job.job_listing_id} className="p-5 space-y-4 hover:bg-gray-700/40 transition-colors relative">
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-start gap-3">
                                                <input 
                                                    type="checkbox" 
                                                    className="mt-1.5 rounded bg-gray-900 border-gray-600 text-[#4E4FEB] focus:ring-[#4E4FEB]"
                                                    checked={selectedRows.includes(job.job_listing_id)}
                                                    onChange={() => toggleRowSelection(job.job_listing_id)}
                                                />
                                                <div>
                                                    <button type="button" onClick={() => setSelectedJob(job)} className="text-left font-bold text-lg text-white hover:text-[#4E4FEB] transition-colors leading-tight">
                                                        {job.job_title}
                                                    </button>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${statusInfo.color}`}>
                                                            {statusInfo.label}
                                                        </span>
                                                        <span className="text-xs text-gray-500 font-mono">ID: {job.job_id_number || `US${1000 + job.job_listing_id}`}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="pl-7 space-y-2 text-sm text-gray-300">
                                            {job.job_location && (
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <MapPin className="w-4 h-4 text-gray-500" />
                                                    {job.job_location}
                                                </div>
                                            )}
                                            <div className="flex items-center gap-2 text-gray-400">
                                                <Briefcase className="w-4 h-4 text-gray-500" />
                                                <span className="text-[#4E4FEB]">{job.job_category || 'N/A'}</span>
                                                <span className="text-gray-600">•</span>
                                                <span className="text-[#4E4FEB]">{job.job_work_type || 'N/A'}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-400">
                                                <Calendar className="w-4 h-4 text-gray-500" />
                                                <div className="flex flex-col">
                                                    <span className="text-white text-xs">Published</span>
                                                    <span className="text-xs">{formatDate(job.job_posting_date)}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button type="button" onClick={() => setSelectedJob(job)} className="ml-7 rounded-full border border-[#4E4FEB]/60 px-4 py-1.5 text-xs font-semibold text-[#8d91ff] transition hover:bg-[#4E4FEB] hover:text-white">
                                            View details
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                </div>
            </div>
        </div>
        {selectedJob && <JobDetailsModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
        {jobToDelete && <DeleteJobModal job={jobToDelete} onCancel={() => setJobToDelete(null)} onConfirm={handleDeleteJob} />}
        </>
    );
};

export default JobListings;
