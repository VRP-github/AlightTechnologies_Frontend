import React, { useState, useEffect, useRef } from 'react';
import BlurText from '../design/BlurText.jsx';
import ApplyForm from './ApplyForm.jsx';
import ShareJobModal from './ShareJobModal.jsx';
import DOMPurify from 'dompurify';
import { apiUrl } from '../../services/apiConfig';

const formatResponsibilities = (text) => {
    if (!text) return null;
    const items = text.split(/\n+/).filter(item => item.trim());
    const cleanedItems = items.map(item =>
        item.replace(/^[\d\.\-\*\•\s]+/, '').trim()
    ).filter(item => item);
    return cleanedItems;
};

const formatSalary = (minimum, maximum) => {
    const formatAmount = (amount) => {
        if (amount === null || amount === undefined || amount === '') return null;
        const numericAmount = Number(amount);
        if (Number.isNaN(numericAmount)) return String(amount);
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
        }).format(numericAmount);
    };

    const minimumAmount = formatAmount(minimum);
    const maximumAmount = formatAmount(maximum);
    if (!minimumAmount && !maximumAmount) return 'Salary not disclosed';
    if (minimumAmount && maximumAmount && minimumAmount !== maximumAmount) {
        return `${minimumAmount} - ${maximumAmount}`;
    }
    return minimumAmount || maximumAmount;
};

const formatApplicationDeadline = (deadline) => {
    if (!deadline) return 'Open until filled';
    const parsedDeadline = new Date(`${deadline}T00:00:00`);
    if (Number.isNaN(parsedDeadline.getTime())) return deadline;
    return parsedDeadline.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

const ResumeModal = ({ isOpen, onClose }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedFileName, setSelectedFileName] = useState('');
    const [status, setStatus] = useState('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const allowedExt = ['pdf', 'doc', 'docx'];

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const name = file.name;
        const ext = name.split('.').pop().toLowerCase();
        if (!allowedExt.includes(ext)) {
            setStatus('error');
            setErrorMessage('Invalid file type. Please upload PDF or DOCX.');
            setSelectedFile(null);
            setSelectedFileName('');
            e.target.value = '';
            return;
        }
        setSelectedFile(file);
        setSelectedFileName(name);
        setStatus('idle');
        setErrorMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            setStatus('error');
            setErrorMessage('Please select a resume file to upload.');
            return;
        }
        setStatus('sending');
        const form = e.target;

        // 1. Get values
        const fullName = form.name.value;
        const email = form.email.value;
        const role = form.role.value;
        const skills = form.skills.value;
        const message = form.message.value;

        try {
            const formData = new FormData();
            formData.append('name', fullName);
            formData.append('email', email);
            formData.append('skills', skills);
            formData.append('role', role);
            formData.append('message', message);
            formData.append('resume', selectedFile);

            const response = await fetch(apiUrl('/career/submit-talent-pool/'), {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!response.ok || !data.success) throw new Error(data.error || data.message || 'Failed to submit application.');
            setStatus('success');
            setSelectedFile(null);
            setSelectedFileName('');
            form.reset();
        } catch (error) {
            console.error('Submission Error:', error);
            setStatus('error');
            setErrorMessage(error.message || 'Something went wrong. Please try again.');
        }
    };

    const handleClose = () => {
        setStatus('idle');
        setErrorMessage('');
        setSelectedFile(null);
        setSelectedFileName('');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200">
            <div className="bg-slate-800 rounded-3xl p-8 max-w-xl w-full border border-slate-700 shadow-2xl relative overflow-hidden transform animate-in zoom-in-95 duration-200">
                <div className="absolute inset-0 z-0 pointer-events-none opacity-20"
                     style={{
                         backgroundImage: `linear-gradient(to right, #e7e5e4 1px, transparent 1px), linear-gradient(to bottom, #e7e5e4 1px, transparent 1px)`,
                         backgroundSize: "20px 20px",
                         maskImage: `radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)`,
                     }}
                />
                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-2xl font-bold text-white">
                                {status === 'success' ? 'Submission Received' : 'Submit Your Resume'}
                            </h3>
                            {status !== 'success' && (
                                <p className="text-slate-400 text-sm mt-1">Join our talent pool for future opportunities.</p>
                            )}
                        </div>
                        <button onClick={handleClose} className="text-slate-400 hover:text-white transition-colors p-1">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                    {status === 'success' ? (
                        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div role="alert" className="alert alert-success alert-soft p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 flex items-center gap-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                <span className="font-medium">Your resume has been submitted successfully!</span>
                            </div>
                            <p className="text-slate-300 text-center">Thank you for your interest. Our team will review your application and get back to you shortly.</p>
                            <button onClick={handleClose} className="w-full bg-[#4E4FEB] hover:bg-blue-600 text-white font-bold py-3 rounded-full transition-transform hover:scale-[1.02] shadow-lg">Close</button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {status === 'error' && (
                                <div role="alert" className="alert alert-warning alert-soft p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-200 flex items-center gap-3 text-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    <span>{errorMessage}</span>
                                </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                                    <input type="text" name="name" required className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#4E4FEB] transition-colors placeholder-slate-500" placeholder="John Doe" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
                                    <input type="email" name="email" required className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#4E4FEB] transition-colors placeholder-slate-500" placeholder="john@example.com" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Interested Role / Job Title</label>
                                <input type="text" name="role" required className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#4E4FEB] transition-colors placeholder-slate-500" placeholder="e.g. Frontend Developer" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">
                                    Key Skills <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="skills"
                                    required
                                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#4E4FEB] transition-colors placeholder-slate-500"
                                    placeholder="React, Node.js, Python, SQL"
                                />
                                <p className="text-xs text-slate-400 mt-1 ml-1">Please separate skills with commas.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Message</label>
                                <textarea name="message" rows="3" className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#4E4FEB] transition-colors placeholder-slate-500 resize-none" placeholder="Tell us about yourself..."></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Upload Resume (PDF/DOCX)</label>
                                <div className={`relative border-2 border-dashed rounded-xl transition-colors group ${status === 'error' ? 'border-red-500/50 bg-red-500/5' : 'border-slate-600 bg-slate-700/50 hover:bg-slate-700'}`}>
                                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                                    <div className="text-center py-6">
                                        <svg className={`mx-auto h-10 w-10 transition-colors mb-2 ${selectedFileName ? 'text-[#4E4FEB]' : 'text-slate-400 group-hover:text-[#4E4FEB]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                                        {selectedFileName ? <p className="text-sm font-medium text-white break-all px-4">{selectedFileName}</p> : <p className="text-sm text-slate-400">Click to upload or drag and drop</p>}
                                    </div>
                                </div>
                            </div>
                            <div className="pt-2">
                                <button type="submit" disabled={status === 'sending'} className="w-full bg-[#4E4FEB] hover:bg-blue-600 text-white font-bold py-3 rounded-full transition-transform hover:scale-[1.02] active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                                    {status === 'sending' ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

const JobDetailsModal = ({ job, onClose, startInApplyMode = false }) => {
    const [showApplyForm, setShowApplyForm] = useState(startInApplyMode);
    const [showShareModal, setShowShareModal] = useState(false);
    useEffect(() => {
        setShowApplyForm(startInApplyMode && !job?.isClosed);
    }, [job, startInApplyMode]);
    if (!job) return null;

    const shareUrl = `${window.location.origin}${window.location.pathname}?jobId=${job.id}`;

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-slate-800 w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 duration-300 border border-slate-700">
                    <div className="flex justify-between items-center px-6 py-4 border-b border-slate-700 bg-slate-900">
                        <button onClick={showApplyForm ? () => setShowApplyForm(false) : onClose} className="text-blue-400 font-medium hover:underline flex items-center gap-1">
                            &lt;&lt; {showApplyForm ? 'Back to Job Details' : 'Back to all jobs'}
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar bg-slate-800 text-slate-300">
                        {showApplyForm ? (
                            <ApplyForm job={job} onBack={() => setShowApplyForm(false)} />
                        ) : (
                            <>
                                <div className="bg-slate-800 border border-slate-600 rounded-xl p-6 mb-8 shadow-sm">
                                    <h1 className="text-2xl md:text-3xl font-bold text-[#4E4FEB] mb-2">{job.title}</h1>
                                    <div className="mb-3">
                                        {job.companyName && (
                                            <p className="text-xl text-white font-semibold">{job.companyName}</p>
                                        )}
                                        {job.jobId && (
                                            <p className="text-white text-sm font-mono italic">Job id: {job.jobId}</p>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center text-sm text-slate-400 mb-6 gap-x-4 gap-y-2">
                                        <span className="flex items-center">
                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                            {job.location}
                                        </span>
                                        {job.workType && (
                                            <span className="flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                                                <span className="px-3 py-1 bg-[#4E4FEB] rounded-full text-white text-xs font-semibold">{job.workType}</span>
                                            </span>
                                        )}
                                        <span className="flex items-center">
                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                            {job.date ? new Date(job.date).toLocaleDateString() : ''}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                                        <div className="rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3">
                                            <p className="text-xs uppercase tracking-wider text-slate-500">Salary range</p>
                                            <p className="mt-1 font-semibold text-white">{formatSalary(job.minSalary, job.maxSalary)}</p>
                                        </div>
                                        <div className="rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3">
                                            <p className="text-xs uppercase tracking-wider text-slate-500">Application deadline</p>
                                            <p className="mt-1 font-semibold text-[#5AB2FF]">{formatApplicationDeadline(job.deadline)}</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        {!job.isClosed ? (
                                            <button className="bg-[#5AB2FF] hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-full transition shadow-md" onClick={() => setShowApplyForm(true)}>
                                                Apply Now
                                            </button>
                                        ) : (
                                            <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-700 border border-slate-600 text-slate-400 text-sm font-semibold">
                                                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 115.636 5.636m12.728 12.728L5.636 5.636"/></svg>
                                                This position is no longer accepting applications
                                            </div>
                                        )}
                                        <button className="border border-slate-500 text-slate-300 hover:bg-slate-700 font-bold py-2 px-6 rounded-full transition ml-auto flex items-center gap-2" onClick={() => setShowShareModal(true)}>
                                            Share Job
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-6 text-slate-300 leading-relaxed">
                                    {job.aboutUs && (
                                        <div>
                                            <h3 className="text-xl font-bold text-white mb-2">About Us</h3>
                                            <p className="whitespace-pre-line">{job.aboutUs}</p>
                                        </div>
                                    )}
                                    <hr className="border-slate-700 my-6" />
                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-2">Job Description</h3>
                                        <div
                                            className="[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-2 [&_p]:mb-4 [&_strong]:text-white"
                                            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(job.fullDescription || '') }}
                                        />
                                    </div>
                                    {job.responsibilities && (
                                        <div className="p-6 bg-slate-900 rounded-lg border border-slate-700">
                                            <h4 className="font-semibold text-slate-200 mb-4 text-lg">Key Responsibilities:</h4>
                                            <ol className="space-y-3">
                                                {formatResponsibilities(job.responsibilities).map((item, index) => (
                                                    <li key={index} className="flex text-slate-300">
                                                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#4E4FEB] text-white font-bold text-sm mr-3 flex-shrink-0 mt-0.5">
                                                            {index + 1}
                                                        </span>
                                                        <span className="flex-1 leading-relaxed">{item}</span>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            <ShareJobModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} url={shareUrl} />
        </>
    );
};

const FilterSidebar = ({ filters, setFilters, onClear, onApply, onOpenModal }) => {
    return (
        <div className="space-y-6">
            <div className="bg-[#4E4FEB] p-6 rounded-2xl text-white shadow-md relative overflow-hidden">
                <div className="absolute inset-0 z-0 pointer-events-none opacity-30" style={{ backgroundImage: `linear-gradient(to right, #e7e5e4 1px, transparent 1px), linear-gradient(to bottom, #e7e5e4 1px, transparent 1px)`, backgroundSize: "20px 20px", maskImage: `radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)` }} />
                <div className="relative z-10 space-y-4">
                    <h3 className="font-bold text-xl mb-4">Filters</h3>
                    <div><label className="block text-sm font-medium mb-1">Sort Order</label><select value={filters.sortOrder} onChange={(e) => setFilters(prev => ({ ...prev, sortOrder: e.target.value }))} className="w-full p-2.5 text-gray-700 bg-white rounded-2xl focus:outline-none"><option>Most Recent</option><option>Oldest</option></select></div>
                    {/* <div><label className="block text-sm font-medium mb-1">Work Model</label><select value={filters.workModel} onChange={(e) => setFilters(prev => ({ ...prev, workModel: e.target.value }))} className="w-full p-2.5 text-gray-700 bg-white rounded-2xl focus:outline-none"><option>All</option><option>Remote</option><option>Hybrid</option><option>Onsite</option></select></div> */}
                    {/* <div><label className="block text-sm font-medium mb-1">Industry</label><select value={filters.industry} onChange={(e) => setFilters(prev => ({ ...prev, industry: e.target.value }))} className="w-full p-2.5 text-gray-700 bg-white rounded-2xl focus:outline-none"><option>All</option><option>Technology</option><option>Finance</option></select></div> */}
                    <div><label className="block text-sm font-medium mb-1">Location</label><input value={filters.city} onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))} type="text" placeholder="City" className="w-full p-2.5 text-gray-700 bg-white rounded-2xl focus:outline-none" /></div>
                    <button onClick={() => onApply && onApply(filters)} className="w-full bg-white text-blue-500 font-bold py-2 rounded-2xl mt-4 hover:bg-gray-100 transition shadow-lg">Refine Results</button>
                    <div className="text-center pt-2"><button onClick={() => onClear && onClear()} className="text-sm underline hover:text-gray-200">Clear Filters</button></div>
                </div>
            </div>
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-sm text-center">
                <h4 className="font-bold text-lg mb-2 text-white">Didn't find a role that matches your skills?</h4>
                <p className="text-sm text-slate-300 mb-4">We'd like to stay connected. Join our talent pool, and our recruiters will reach out when a job matches your skills.</p>
                <button onClick={onOpenModal} className="bg-[#4E4FEB] text-white font-bold py-2 px-6 rounded-full hover:bg-blue-500 transition shadow-none w-full">Submit Resume</button>
            </div>
        </div>
    );
};

const DetailedJobCard = ({ job, onClick, onApply, workModelFilter }) => {
    let showWorkType = true;
    return (
        <div
            onClick={() => onClick(job)}
            className="bg-slate-800 p-6 rounded-4xl border border-slate-700 hover:shadow-lg hover:border-[#4E4FEB] transition-all duration-200 mb-4 cursor-pointer group"
        >
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-[#4E4FEB] transition-colors">{job.title}</h3>
            <div className="flex flex-col mb-2">
                {job.companyName && (
                    <p className="text-[#4E4FEB] font-semibold text-sm">{job.companyName}</p>
                )}
                {job.jobId && (
                    <p className="text-white text-xs font-mono uppercase tracking-wider">JOB ID: {job.jobId}</p>
                )}
            </div>
            <div className="flex flex-wrap items-center text-sm text-slate-400 mb-3 gap-x-4 gap-y-2">
                <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    {job.location}
                </span>
                {job.workType && showWorkType && (
                    <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        <span className="px-2 py-0.5 bg-slate-700 rounded-full text-xs font-medium">{job.workType}</span>
                    </span>
                )}
                <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    {job.date ? new Date(job.date).toLocaleDateString() : ''}
                </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">Salary range</p>
                    <p className="mt-1 text-sm font-semibold text-white">{formatSalary(job.minSalary, job.maxSalary)}</p>
                </div>
                <div className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">Apply by</p>
                    <p className="mt-1 text-sm font-semibold text-[#5AB2FF]">{formatApplicationDeadline(job.deadline)}</p>
                </div>
            </div>
            <div className="text-slate-300 text-sm leading-relaxed mb-4 line-clamp-2" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(job.description || '') }} />

            <div className="flex items-center justify-between">
                {!job.isClosed ? (
                    <button
                        className="bg-[#5AB2FF] hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-full transition shadow-md"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onApply) onApply(job);
                        }}
                    >
                        Apply Now
                    </button>
                ) : (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-700 border border-slate-600 text-slate-400 text-sm font-semibold">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg>
                        No Longer Accepting Applications
                    </span>
                )}
                <span className="text-xs text-slate-500">Tap card for details</span>
            </div>
        </div>
    );
};

const JobPortal = () => {
    const jobsSectionRef = useRef(null);

    const headingColor = 'text-white';
    const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [startInApplyMode, setStartInApplyMode] = useState(false);
    const [filters, setFilters] = useState({ sortOrder: 'Most Recent', workModel: 'All', industry: 'All', city: '' });
    const [searchTerm, setSearchTerm] = useState('');
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const jobsPerPage = 3;

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                const response = await fetch(apiUrl('/career/job-listings/'));
                if (!response.ok) throw new Error('Failed to fetch jobs');
                const responseData = await response.json();
                const listings = Array.isArray(responseData)
                    ? responseData
                    : responseData.job_listings || [];

                const isActiveJob = (value) => (
                    value === true ||
                    value === 1 ||
                    String(value).trim().toUpperCase() === 'Y'
                );

                const mappedJobs = listings
                    .filter(job => isActiveJob(job.is_active ?? job.is_Active))
                    .map(job => ({
                        id: job.job_listing_id,
                        jobId: job.job_id_number || '',
                        title: job.job_title,
                        companyName: job.company_name || 'Alight Technologies',
                        location: job.job_location || 'Location TBD',
                        workType: job.job_work_type || '',
                        date: job.job_posting_date,
                        minSalary: job.min_salary,
                        maxSalary: job.max_salary,
                        deadline: job.deadline || job.application_deadline,
                        description: job.excerpt || job.job_short_description || '',
                        fullDescription: job.job_description || '',
                        aboutUs: job.job_about_us || '',
                        responsibilities: job.job_requirements || job.job_responsibilities || '',
                        isActive: true,
                        isClosed: false
                    }));
                console.log("Mapped Jobs:", mappedJobs);
                setJobs(mappedJobs);
                setError(null);
            } catch (err) {
                console.error("Error fetching jobs:", err);
                setError('Coming Soon! We are updating our job listings. For more details regarding jobs contact at');
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    useEffect(() => {
        if (jobs.length > 0) {
            const params = new URLSearchParams(window.location.search);
            const sharedJobId = params.get('jobId');
            if (sharedJobId) {
                const jobToOpen = jobs.find(j => String(j.id) === String(sharedJobId));
                if (jobToOpen) {
                    setSelectedJob(jobToOpen);
                }
            }
        }
    }, [jobs]);

    const handleClearFilters = () => {
        setFilters({ sortOrder: 'Most Recent', workModel: 'All', industry: 'All', city: '' });
        setSearchTerm('');
        setCurrentPage(1);
    };

    const handleApplyFilters = (appliedFilters) => {
        setCurrentPage(1);
    };

    const filteredJobs = jobs.filter((job) => {
        const q = searchTerm.trim().toLowerCase();
        if (q) {
            const inTitle = job.title.toLowerCase().includes(q);
            const inExcerpt = job.description.toLowerCase().replace(/<[^>]*>?/gm, '').includes(q);
            const inFullDesc = job.fullDescription.toLowerCase().replace(/<[^>]*>?/gm, '').includes(q);
            const inLocation = job.location.toLowerCase().includes(q);
            if (!(inTitle || inExcerpt || inFullDesc || inLocation)) return false;
        }
        if (filters.city && !job.location.toLowerCase().includes(filters.city.toLowerCase())) return false;
        if (filters.workModel && filters.workModel !== 'All') {
            const wm = filters.workModel.toLowerCase().replace('-', ''); // "on-site" -> "onsite"
            const jobWorkType = (job.workType || '').toLowerCase();
            
            // Strictly check the workType field provided by the backend
            const isRemote = jobWorkType.includes('remote');
            const isHybrid = jobWorkType.includes('hybrid');
            const isOnsite = jobWorkType.includes('onsite') || jobWorkType.includes('on-site');

            if (wm === 'remote' && !isRemote) return false;
            if (wm === 'hybrid' && !isHybrid) return false;
            if (wm === 'onsite' && !isOnsite) return false;
        }
        if (filters.industry && filters.industry !== 'All' && !job.description.toLowerCase().replace(/<[^>]*>?/gm, '').includes(filters.industry.toLowerCase())) return false;
        return true;
    }).sort((a, b) => {
        if (filters.sortOrder === 'Most Recent') {
            return new Date(b.date) - new Date(a.date);
        } else if (filters.sortOrder === 'Oldest') {
            return new Date(a.date) - new Date(b.date);
        }
        return 0;
    });

    const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
    const indexOfLastJob = currentPage * jobsPerPage;
    const indexOfFirstJob = indexOfLastJob - jobsPerPage;
    const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);

    const scrollToTopSection = () => {
        if (jobsSectionRef.current) {
            jobsSectionRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
            scrollToTopSection();
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
            scrollToTopSection();
        }
    };

    const handlePageClick = (pageNumber) => {
        setCurrentPage(pageNumber);
        scrollToTopSection();
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    return (
        <section
            ref={jobsSectionRef}
            className="max-w-7xl mx-auto px-4 mt-20"
            id="openings"
        >
            <ResumeModal isOpen={isResumeModalOpen} onClose={() => setIsResumeModalOpen(false)} />
            {selectedJob && (
                <JobDetailsModal
                    job={selectedJob}
                    startInApplyMode={startInApplyMode}
                    onClose={() => {
                        setSelectedJob(null);
                        setStartInApplyMode(false);
                    }}
                />
            )}
            <div className="text-center mb-12">
                <BlurText text="Find Your Perfect Role" delay={80} animateBy="words" direction="top" className={`w-full justify-center text-center text-3xl sm:text-4xl md:text-5xl font-bold ${headingColor}`} />
                <p className="text-2xl text-slate-400 mt-2">Join our team and help shape the future.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                <div className="lg:col-span-1">
                    <FilterSidebar filters={filters} setFilters={setFilters} onClear={handleClearFilters} onApply={handleApplyFilters} onOpenModal={() => setIsResumeModalOpen(true)} />
                </div>
                <div className="lg:col-span-3">
                    <div className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h3 className={`text-xl font-semibold ${headingColor}`}>
                            {loading ? 'Loading...' : `${filteredJobs.length} Current Openings`}
                        </h3>
                        <div className="relative text-gray-600 w-full md:w-auto md:min-w-75">
                            <input type="search" name="search" placeholder="Search Job Title, Keyword..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-slate-800 text-white placeholder-slate-400 border border-slate-700 h-12 w-full px-5 pr-10 rounded-full text-sm focus:outline-none focus:border-[#4E4FEB] transition-colors shadow-sm" />
                            <button type="submit" className="absolute right-0 top-0 mt-4 mr-4" onClick={(e) => e.preventDefault()}>
                                <svg className="h-4 w-4 fill-current text-white hover:text-[#4E4FEB] transition-colors" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56.966 56.966"><path d="M55.146,51.887L41.588,37.786c3.486-4.144,5.396-9.358,5.396-14.786c0-12.682-10.318-23-23-23s-23,10.318-23,23 s10.318,23,23,23c4.761,0,9.298-1.436,13.177-4.162l13.661,14.208c0.571,0.593,1.339,0.92,2.162,0.92 c0.779,0,1.518-0.297,2.079-0.837C56.255,54.982,56.293,53.08,55.146,51.887z M23.984,6c9.374,0,17,7.626,17,17s-7.626,17-17,17 s-17-7.626-17-17S14.61,6,23.984,6z"/></svg>
                            </button>
                        </div>
                    </div>
                    <div>
                        {loading ? (
                            <div className="flex justify-center py-20">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4E4FEB]"></div>
                            </div>
                        ) : error ? (
                            <div className="relative w-full max-w-lg mx-auto my-12 overflow-hidden rounded-3xl border border-red-500/20 bg-gradient-to-b from-red-500/5 to-red-900/5 p-8 text-center backdrop-blur-xl shadow-[0_0_40px_-10px_rgba(239,68,68,0.2)]">
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-red-500/10 rounded-full blur-[60px] pointer-events-none"></div>
                                <div className="relative z-10 flex flex-col items-center gap-4">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-red-200/70 max-w-xs mx-auto leading-relaxed">{error}</p>
                                        <p className="text-sm font-medium text-red-200/70 max-w-xs mx-auto leading-relaxed">
                                            <a href="mailto:info@strongpoint.digital">info@strongpoint.digital</a>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : currentJobs.length > 0 ? (
                            currentJobs.map((job) => (
                                <DetailedJobCard
                                    key={job.id}
                                    job={job}
                                    onClick={(jobData) => {
                                        setStartInApplyMode(false);
                                        setSelectedJob(jobData);
                                    }}
                                    onApply={(jobData) => {
                                        setStartInApplyMode(true);
                                        setSelectedJob(jobData);
                                    }}
                                    workModelFilter={filters.workModel}
                                />
                            ))
                        ) : (
                            <div className="text-center py-10 text-slate-400">No jobs found matching your criteria.</div>
                        )}
                    </div>
                    {!loading && !error && filteredJobs.length > 0 && (
                        <div className="flex justify-between items-center mt-6">
                            <div className="text-slate-400 text-sm">
                                Showing {indexOfFirstJob + 1}-{Math.min(indexOfLastJob, filteredJobs.length)} of {filteredJobs.length}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={handlePrevPage}
                                    disabled={currentPage === 1}
                                    className={`px-4 py-2 border rounded-lg transition ${
                                        currentPage === 1
                                            ? 'border-slate-700 text-slate-600 cursor-not-allowed'
                                            : 'border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-[#4E4FEB]'
                                    }`}
                                >
                                    &lt; Previous
                                </button>
                                <div className="flex gap-1">
                                    {[...Array(totalPages)].map((_, index) => {
                                        const pageNum = index + 1;
                                        if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => handlePageClick(pageNum)}
                                                    className={`px-3 py-2 border rounded-lg transition ${
                                                        currentPage === pageNum
                                                            ? 'bg-[#4E4FEB] border-[#4E4FEB] text-white font-bold'
                                                            : 'border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-[#4E4FEB]'
                                                    }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                                            return <span key={pageNum} className="px-2 py-2 text-slate-500">...</span>;
                                        }
                                        return null;
                                    })}
                                </div>
                                <button
                                    onClick={handleNextPage}
                                    disabled={currentPage === totalPages}
                                    className={`px-4 py-2 border rounded-lg transition ${
                                        currentPage === totalPages
                                            ? 'border-slate-700 text-slate-600 cursor-not-allowed'
                                            : 'border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-[#4E4FEB]'
                                    }`}
                                >
                                    Next &gt;
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default JobPortal;
