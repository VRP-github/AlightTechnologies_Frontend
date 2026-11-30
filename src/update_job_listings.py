import re

with open('JobListings.jsx', 'r') as f:
    content = f.read()

# 1. Add useMemo and useRef to imports
content = content.replace("import React, { useState, useEffect } from 'react';", "import React, { useState, useEffect, useMemo, useRef } from 'react';")

# 2. State & Logic replacement
old_logic = """    // Placeholders for pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = 3; 
    const totalItems = 52; 

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 300);
        return () => clearTimeout(handler);
    }, [searchQuery]);

    // We use a base URL placeholder - adjust this to your actual API base URL.
    const API_URL = 'http://localhost:8000/career/job-listings/';

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await axios.get(API_URL);
                if (response.data && response.data.job_listings) {
                    setJobs(response.data.job_listings);
                }
            } catch (error) {
                console.error("Error fetching job listings:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, []);

    const toggleRowSelection = (jobId) => {
        setSelectedRows(prev => 
            prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
        );
    };

    const baseJobs = [...localJobs, ...jobs];

    const displayJobs = baseJobs.filter(job => {
        if (!debouncedSearchQuery) return true;
        const query = debouncedSearchQuery.toLowerCase();
        const titleMatch = (job.job_title || '').toLowerCase().includes(query);
        const idMatch = `us${1000 + job.job_listing_id}`.includes(query);
        const locationMatch = (job.job_location || '').toLowerCase().includes(query);
        return titleMatch || idMatch || locationMatch;
    });"""

new_logic = """    const [searchQuery, setSearchQuery] = useState('');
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

    // We use a base URL placeholder - adjust this to your actual API base URL.
    const API_URL = 'http://localhost:8000/career/job-listings/';

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await axios.get(API_URL);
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

    const filterOptions = useMemo(() => {
        const categories = new Set();
        const types = new Set();
        const locations = new Set();
        baseJobs.forEach(job => {
            if (job.job_category) categories.add(job.job_category);
            if (job.job_work_type) types.add(job.job_work_type);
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
        return baseJobs.filter(job => {
            // 1. Search Logic
            if (debouncedSearchQuery) {
                let match = false;
                try {
                    const regex = new RegExp(debouncedSearchQuery, 'i');
                    match = regex.test(job.job_title || '') || 
                            regex.test(`us${1000 + job.job_listing_id}`) || 
                            regex.test(job.job_location || '');
                } catch (e) {
                    const query = debouncedSearchQuery.toLowerCase();
                    match = (job.job_title || '').toLowerCase().includes(query) ||
                            `us${1000 + job.job_listing_id}`.includes(query) ||
                            (job.job_location || '').toLowerCase().includes(query);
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
                if (!selectedFilters.category.includes(job.job_category)) return false;
            }
            if (selectedFilters.type.length > 0) {
                if (!selectedFilters.type.includes(job.job_work_type)) return false;
            }
            if (selectedFilters.location.length > 0) {
                if (!selectedFilters.location.includes(job.job_location)) return false;
            }

            return true;
        });
    }, [baseJobs, debouncedSearchQuery, dateFilter, customDateRange, selectedFilters]);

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

    const getDateFilterLabel = () => {
        switch (dateFilter) {
            case 'today': return 'Today';
            case '7days': return 'Last 7 days';
            case '30days': return 'Last 30 days';
            case 'custom': return 'Custom range';
            default: return 'All dates';
        }
    };

    const activeFilterCount = Object.values(selectedFilters).reduce((acc, curr) => acc + curr.length, 0);"""

if old_logic in content:
    content = content.replace(old_logic, new_logic)
else:
    print("Could not find old logic chunk!")

# 3. Toolbar Replacement
old_toolbar = """                            {/* All dates dropdown */}
                            <div className="relative">
                                <select className="appearance-none bg-gray-900 text-gray-300 border border-gray-600 rounded px-3 py-1.5 pr-8 focus:outline-none focus:border-[#4E4FEB] cursor-pointer text-sm">
                                    <option>All dates</option>
                                </select>
                                <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2.5 pointer-events-none" />
                            </div>

                            {/* Filter Button */}
                            <button className="bg-transparent hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded border border-gray-600 transition-colors flex items-center gap-1.5">
                                <Filter className="w-3.5 h-3.5" />
                                Filter
                            </button>"""

new_toolbar = """                            {/* All dates dropdown */}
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
                            </div>"""

if old_toolbar in content:
    content = content.replace(old_toolbar, new_toolbar)
else:
    print("Could not find old toolbar chunk!")

# 4. Pagination Controls update
old_pagination = """                        {/* Pagination Controls */}
                        <div className="flex items-center gap-4 w-full lg:w-auto justify-end">
                            <span className="text-gray-400">{totalItems} items</span>
                            <div className="flex items-center gap-1">
                                <button className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50">
                                    <ChevronsLeft className="w-4 h-4" />
                                </button>
                                <button className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50">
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
                                <button className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                                <button className="p-1 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50">
                                    <ChevronsRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>"""

new_pagination = """                        {/* Pagination Controls */}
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
                        </div>"""

if old_pagination in content:
    content = content.replace(old_pagination, new_pagination)
else:
    print("Could not find pagination chunk!")

# 5. displayJobs map to paginatedJobs map
content = content.replace("displayJobs.map((job) => {", "paginatedJobs.map((job) => {")

with open('JobListings.jsx', 'w') as f:
    f.write(content)
