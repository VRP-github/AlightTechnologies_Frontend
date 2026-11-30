import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, CalendarDays, Plus, Briefcase, FileText, UserPlus, Clock, PieChart, MoreHorizontal, CheckCircle2, Circle, ListChecks } from 'lucide-react';
import { useJobContext } from './JobContext';
import { apiUrl } from '../../services/apiConfig';

// Generate mock applicants to realistically populate the dashboard.
// This allows the layout to immediately look populated while keeping the
// computation logic ready for when an actual DB API is hooked up.
const generateMockApplicants = () => {
    const apps = [];
    const categories = ['Engineering', 'Design', 'Product', 'Sales', 'Marketing'];
    const locations = ['New York', 'San Francisco', 'Remote (US)', 'London', 'Other'];
    
    // Total 1240 applications to match the design brief
    for (let i = 0; i < 1240; i++) {
        let stage = 'Applied';
        if (i < 50) stage = 'Hired';
        else if (i < 140) stage = 'Offer';
        else if (i < 390) stage = 'Interview';

        let category = 'Engineering';
        if (i > 500) category = 'Design';
        if (i > 800) category = 'Product';
        if (i > 1000) category = 'Sales';
        if (i > 1150) category = 'Marketing';

        let location = 'New York';
        if (i % 3 === 1) location = 'San Francisco';
        if (i % 5 === 2) location = 'Remote (US)';
        if (i % 10 === 3) location = 'London';
        if (i % 20 === 4) location = 'Other';

        // general vs applied to specific job split (~25% general)
        const isGeneral = i % 4 === 0;
        
        // Ensure 12 apps were from "this week" (last 7 days), rest are older
        const daysAgo = i < 12 ? Math.floor(Math.random() * 7) : Math.floor(Math.random() * 30) + 7;
        const submittedAt = new Date(Date.now() - daysAgo * 86400000).toISOString();

        apps.push({ id: i, isGeneral, category, location, stage, submittedAt });
    }
    return apps;
};

const MOCK_APPLICANTS = generateMockApplicants();

const normalizeDashboardApplication = (application) => {
    const job = application.job_listing || {};
    const statusMap = {
        submitted: 'Applied',
        under_review: 'Review',
        interview: 'Interview',
        rejected: 'Rejected',
        accepted: 'Hired',
    };

    return {
        id: application.application_id,
        isGeneral: application.application_type === 'talent_pool' || !job.job_listing_id,
        category: job.job_category || (application.application_type === 'talent_pool' ? 'General Talent Pool' : 'Other'),
        location: job.job_location || 'Not specified',
        stage: statusMap[application.application_status] || 'Applied',
        submittedAt: application.submitted_at,
    };
};

const parseTodoDate = (value) => {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
};

const formatTodoDueDate = (value) => {
    const date = parseTodoDate(value);
    if (!date) return value || 'No due date';
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
};

const getTodoDateState = (value, done) => {
    if (done) return 'complete';
    const date = parseTodoDate(value);
    if (!date) return 'none';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysUntilDue = Math.ceil((date - today) / 86400000);
    if (daysUntilDue < 0) return 'overdue';
    if (daysUntilDue <= 1) return 'soon';
    return 'upcoming';
};

export default function HRDashboard() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const { localJobs } = useJobContext();
    const [applicants, setApplicants] = useState([]);
    const [applicationsLoading, setApplicationsLoading] = useState(true);
    const [todos, setTodos] = useState([]);
    const [todoText, setTodoText] = useState('');
    const [todoDue, setTodoDue] = useState('');
    const [dateRange, setDateRange] = useState('30');
    const authConfig = () => {
        const token = localStorage.getItem('wp_token');
        return { headers: token ? { Authorization: `Bearer ${token}` } : {} };
    };

    useEffect(() => {
        axios.get(apiUrl('/career/job-listings/'))
            .then(res => {
                if (res.data?.job_listings) setJobs(res.data.job_listings);
            })
            .catch(() => {
                // Silently ignore if API is not running in this environment
            });
    }, []);

    useEffect(() => {
        axios.get(apiUrl('/career/applications/'))
            .then(response => {
                const applications = response.data?.applications || [];
                setApplicants(applications.map(normalizeDashboardApplication));
            })
            .catch(() => {
                // Keep the dashboard useful when the backend is not running locally.
                setApplicants(MOCK_APPLICANTS);
            })
            .finally(() => setApplicationsLoading(false));
    }, []);

    useEffect(() => {
        axios.get(apiUrl('/auth/todos/'), authConfig())
            .then(response => setTodos(response.data || []))
            .catch(error => console.error('Unable to load dashboard tasks:', error));
    }, []);

    const allJobs = [...localJobs, ...jobs].filter((job, index, collection) => (
        collection.findIndex(item => item.job_listing_id === job.job_listing_id) === index
    ));

    const selectedRangeLabel = {
        '7': 'Last 7 days',
        '30': 'Last 30 days',
        '90': 'Last 90 days',
        all: 'All time',
    }[dateRange];

    const filteredApplicants = applicants.filter(applicant => {
        if (dateRange === 'all') return true;
        const submittedAt = new Date(applicant.submittedAt);
        if (Number.isNaN(submittedAt.getTime())) return false;
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - Number(dateRange));
        return submittedAt >= cutoff;
    });
    
    // --- Computations ---
    const totalOpenJobs = allJobs.filter(j => j.is_active !== false).length;
    const totalApplications = filteredApplicants.length;
    
    const newThisWeek = filteredApplicants.length;
    
    const averageApplicationAge = totalApplications === 0 ? 0 : Math.round(
        filteredApplicants.reduce((total, applicant) => {
            const submittedAt = new Date(applicant.submittedAt).getTime();
            return total + (Number.isNaN(submittedAt) ? 0 : Math.max(0, Date.now() - submittedAt) / 86400000);
        }, 0) / totalApplications
    );
    
    const appliedCount = filteredApplicants.filter(a => !a.isGeneral).length;
    const generalCount = filteredApplicants.filter(a => a.isGeneral).length;
    const appliedPct = totalApplications === 0 ? 0 : Math.round((appliedCount / totalApplications) * 100);
    const generalPct = totalApplications === 0 ? 0 : Math.round((generalCount / totalApplications) * 100);

    // Funnel computation
    const funnelCounts = { Applied: 0, Interview: 0, Offer: 0, Hired: 0 };
    filteredApplicants.forEach(a => {
        funnelCounts.Applied++;
        if (['Review', 'Interview', 'Offer', 'Hired'].includes(a.stage)) funnelCounts.Interview++;
        if (['Offer', 'Hired'].includes(a.stage)) funnelCounts.Offer++;
        if (a.stage === 'Hired') funnelCounts.Hired++;
    });

    // Category computation
    const categories = {};
    filteredApplicants.forEach(a => categories[a.category] = (categories[a.category] || 0) + 1);
    const sortedCategories = Object.entries(categories).sort((a,b) => b[1] - a[1]);
    const maxCat = sortedCategories[0]?.[1] || 1;

    // Location computation
    const locations = {};
    filteredApplicants.forEach(a => locations[a.location] = (locations[a.location] || 0) + 1);
    const sortedLocations = Object.entries(locations).sort((a,b) => b[1] - a[1]);
    const maxLoc = sortedLocations[0]?.[1] || 1;

    const toggleTodo = async (todo) => {
        const nextDone = !todo.done;
        try {
            const response = await axios.patch(apiUrl(`/auth/todos/${todo.id}/`), { done: nextDone }, authConfig());
            setTodos(prev => prev.map(item => item.id === todo.id ? response.data : item));
        } catch (error) {
            console.error('Unable to update task:', error);
        }
    };

    const addTodo = async (event) => {
        event.preventDefault();
        if (!todoText.trim()) return;
        try {
            const response = await axios.post(apiUrl('/auth/todos/'), { text: todoText, due: todoDue }, authConfig());
            setTodos(prev => [...prev, response.data]);
            setTodoText('');
            setTodoDue('');
        } catch (error) {
            console.error('Unable to create task:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 font-sans text-gray-100 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto pt-24">
                
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
                        <p className="text-gray-400 text-sm mt-1">Overview of hiring activity across all active requisitions</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                        <div className="relative w-full sm:w-auto">
                            <label htmlFor="dashboard-date-range" className="sr-only">Dashboard date range</label>
                            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-300 transition-colors hover:bg-gray-700 sm:w-auto">
                                <Calendar className="h-4 w-4 shrink-0" />
                                <select id="dashboard-date-range" value={dateRange} onChange={event => setDateRange(event.target.value)} className="w-full cursor-pointer bg-transparent font-medium outline-none [color-scheme:dark] sm:w-32">
                                    <option value="7">Last 7 days</option>
                                    <option value="30">Last 30 days</option>
                                    <option value="90">Last 90 days</option>
                                    <option value="all">All time</option>
                                </select>
                            </div>
                        </div>
                        <button 
                            onClick={() => navigate('/add-new-job')} 
                            className="w-full sm:w-auto bg-[#4E4FEB] hover:bg-[#3d3edb] hover:-translate-y-0.5 text-white font-bold py-2 px-5 rounded-lg shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2 text-sm"
                        >
                            <Plus className="w-4 h-4 font-bold" />
                            Post a New Job
                        </button>
                    </div>
                </div>

                {/* KPI Cards Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-gray-400 text-sm font-medium">Total Open Jobs</span>
                            <Briefcase className="w-4 h-4 text-[#4E4FEB]" />
                        </div>
                        <div className="text-3xl font-bold text-white">{applicationsLoading ? '—' : totalOpenJobs}</div>
                    </div>
                    
                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-gray-400 text-sm font-medium">Total Applications</span>
                            <FileText className="w-4 h-4 text-[#4E4FEB]" />
                        </div>
                        <div className="flex items-end gap-2">
                            <div className="text-3xl font-bold text-white">{applicationsLoading ? '—' : totalApplications.toLocaleString()}</div>
                            <span className="text-xs font-medium text-gray-500 mb-1.5">{selectedRangeLabel}</span>
                        </div>
                    </div>
                    
                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-gray-400 text-sm font-medium">Applications in Period</span>
                            <UserPlus className="w-4 h-4 text-[#4E4FEB]" />
                        </div>
                        <div className="text-3xl font-bold text-white">{applicationsLoading ? '—' : newThisWeek}</div>
                    </div>
                    
                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-gray-400 text-sm font-medium">Avg Application Age</span>
                            <Clock className="w-4 h-4 text-[#4E4FEB]" />
                        </div>
                        <div className="flex items-end gap-1.5">
                            <div className="text-3xl font-bold text-white">{applicationsLoading ? '—' : averageApplicationAge}</div>
                            <span className="text-sm text-gray-400 mb-1.5 font-medium">days</span>
                        </div>
                    </div>
                    
                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 flex flex-col justify-center">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-gray-400 text-sm font-medium">Source Split</span>
                            <PieChart className="w-4 h-4 text-[#4E4FEB]" />
                        </div>
                        <div className="space-y-3 w-full">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-300 font-medium">Applied</span>
                                    <span className="text-white font-bold">{appliedPct}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-700/50 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#4E4FEB] rounded-full" style={{ width: `${appliedPct}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-300 font-medium">General Pool</span>
                                    <span className="text-white font-bold">{generalPct}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-700/50 rounded-full overflow-hidden">
                                    <div className="h-full bg-gray-500 rounded-full" style={{ width: `${generalPct}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3-Column Visualizations */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12 items-start">
                    {/* To-Do List */}
                    <div className="bg-gray-800 rounded-xl border border-gray-700 p-5 flex flex-col h-[420px] shadow-lg shadow-black/5">
                        <div className="flex justify-between items-start mb-4 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4E4FEB]/10 text-[#7475ff]">
                                    <ListChecks className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">To-Do List</h3>
                                    <p className="mt-0.5 text-xs text-gray-500">Keep your hiring workflow moving</p>
                                </div>
                            </div>
                            <span className="rounded-full border border-gray-700 bg-gray-900/70 px-2.5 py-1 text-xs font-semibold text-gray-400">
                                {todos.length} task{todos.length === 1 ? '' : 's'}
                            </span>
                        </div>
                        <form onSubmit={addTodo} className="mb-4 rounded-xl border border-gray-700 bg-gray-900/70 p-2">
                            <div className="flex gap-2">
                                <input value={todoText} onChange={event => setTodoText(event.target.value)} placeholder="What needs to be done?" aria-label="Task name" className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm text-white placeholder:text-gray-600 outline-none" />
                                <button type="submit" aria-label="Add task" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4E4FEB] text-white shadow-lg shadow-indigo-950/30 transition hover:bg-[#3c3bd9] hover:-translate-y-0.5"><Plus className="h-4 w-4" /></button>
                            </div>
                            <div className="mt-2 flex items-center gap-2 border-t border-gray-800 px-2 pt-2">
                                <CalendarDays className="h-4 w-4 text-gray-500" />
                                <label htmlFor="todo-due-date" className="text-xs font-medium text-gray-500">Due date</label>
                                <input id="todo-due-date" type="date" value={todoDue} onChange={event => setTodoDue(event.target.value)} min={new Date().toISOString().split('T')[0]} className="ml-auto rounded-md border border-gray-700 bg-gray-800 px-2 py-1 text-xs text-gray-200 outline-none transition focus:border-[#4E4FEB] [color-scheme:dark]" />
                            </div>
                        </form>
                        <div className="flex-1 space-y-2 overflow-y-auto pr-1 -mr-1">
                            {todos.length === 0 ? (
                                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-gray-700 bg-gray-900/20 px-4 text-center">
                                    <CheckCircle2 className="mb-2 h-7 w-7 text-gray-700" />
                                    <p className="text-sm font-medium text-gray-400">No tasks yet</p>
                                    <p className="mt-1 text-xs text-gray-600">Add a due date to stay on track.</p>
                                </div>
                            ) : todos.map(todo => {
                                const dateState = getTodoDateState(todo.due, todo.done);
                                const dateStyles = {
                                    overdue: 'border-red-500/20 bg-red-500/10 text-red-400',
                                    soon: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
                                    upcoming: 'border-gray-700 bg-gray-900/60 text-gray-400',
                                    complete: 'border-gray-800 bg-gray-900/30 text-gray-600',
                                    none: 'border-gray-800 bg-gray-900/30 text-gray-600',
                                }[dateState];
                                return (
                                <div 
                                    key={todo.id} 
                                    className={`group flex items-center justify-between gap-3 rounded-xl border px-3 py-3 transition-all duration-200 hover:border-gray-600 hover:bg-gray-700/30 ${todo.done ? 'border-gray-800 bg-gray-900/30' : 'border-gray-700/70 bg-gray-900/30'}`}
                                >
                                    <div className="flex min-w-0 flex-1 cursor-pointer items-center gap-3" onClick={() => toggleTodo(todo)}>
                                        <button 
                                            aria-label={todo.done ? 'Mark task as incomplete' : 'Mark task as complete'}
                                            className="shrink-0 text-gray-500 transition-colors focus:outline-none group-hover:text-[#7475ff]"
                                        >
                                            {todo.done ? <CheckCircle2 className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5" />}
                                        </button>
                                        <span className={`truncate text-sm font-medium transition-all ${todo.done ? 'text-gray-500 line-through' : 'text-gray-200 group-hover:text-white'}`}>
                                            {todo.text}
                                        </span>
                                    </div>
                                    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${dateStyles}`}>
                                        <Calendar className="h-3 w-3" />
                                        {dateState === 'overdue' && <span>Overdue · </span>}
                                        {formatTodoDueDate(todo.due)}
                                    </span>
                                </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Categories */}
                    <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 flex flex-col h-[420px]">
                        <div className="flex justify-between items-center mb-6 shrink-0">
                            <h3 className="font-bold text-white">Applications by Category</h3>
                        </div>
                        <div className="flex-1 space-y-5 justify-center flex flex-col">
                            {sortedCategories.map(([cat, count]) => {
                                const pct = Math.round((count / maxCat) * 100);
                                return (
                                    <div key={cat}>
                                        <div className="flex justify-between text-sm mb-1.5">
                                            <span className="text-gray-300 font-medium">{cat}</span>
                                            <span className="text-white font-bold">{count.toLocaleString()}</span>
                                        </div>
                                        <div className="h-2 w-full bg-gray-700/50 rounded-full overflow-hidden">
                                            <div className="h-full bg-[#4E4FEB] rounded-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Locations */}
                    <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 flex flex-col h-[420px]">
                        <div className="flex justify-between items-center mb-6 shrink-0">
                            <h3 className="font-bold text-white">Applications by Location</h3>
                        </div>
                        <div className="flex-1 space-y-5 justify-center flex flex-col">
                            {sortedLocations.map(([loc, count]) => {
                                const pct = Math.round((count / totalApplications) * 100);
                                const barPct = Math.round((count / maxLoc) * 100);
                                return (
                                    <div key={loc}>
                                        <div className="flex justify-between text-sm mb-1.5">
                                            <span className="text-gray-300 font-medium">{loc}</span>
                                            <span className="text-white font-bold">{pct}%</span>
                                        </div>
                                        <div className="h-2 w-full bg-gray-700/50 rounded-full overflow-hidden">
                                            <div className="h-full bg-[#4E4FEB] rounded-full transition-all duration-500" style={{ width: `${barPct}%` }}></div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
