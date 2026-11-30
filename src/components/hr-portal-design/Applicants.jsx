import React, { useState, useMemo, useEffect } from 'react';
import { Search, Bell, HelpCircle, Filter, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal, X, Edit2, Save, XCircle, FileText, Trash2 } from 'lucide-react';
import axios from 'axios';
import { useJobContext } from './JobContext';
import { apiUrl } from '../../services/apiConfig';

const readJsonResponse = async (response) => {
    const responseText = await response.text();
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json') || responseText.trim().startsWith('<')) {
        throw new Error(
            'Applicants API returned an HTML page instead of JSON. Confirm VITE_API_BASE_URL points to the Django backend.'
        );
    }
    try {
        return JSON.parse(responseText);
    } catch {
        throw new Error('Applicants API returned invalid JSON.');
    }
};

const MOCK_APPLICANTS = [
    { id: 1, appId: 'APP-8402', name: 'Sarah Chen', jobId: 'US1053', jobTitle: 'Data Engineer', skills: ['Python', 'SQL', 'AWS', 'Spark'], submittedAt: '2023-10-24T14:30:00Z', isGeneral: false },
    { id: 2, appId: 'APP-8403', name: 'Marcus Johnson', jobId: null, jobTitle: null, skills: ['React', 'TypeScript', 'Node.js'], submittedAt: '2023-10-24T15:15:00Z', isGeneral: true },
    { id: 3, appId: 'APP-8404', name: 'Emily Rodriguez', jobId: 'US1054', jobTitle: 'Product Manager', skills: ['Agile', 'Jira', 'Roadmapping'], submittedAt: '2023-10-23T09:45:00Z', isGeneral: false },
    { id: 4, appId: 'APP-8405', name: 'James Wilson', jobId: 'US1055', jobTitle: 'UX Designer', skills: ['Figma', 'Prototyping', 'User Research'], submittedAt: '2023-10-22T11:20:00Z', isGeneral: false },
    { id: 5, appId: 'APP-8406', name: 'Aisha Patel', jobId: null, jobTitle: null, skills: ['Marketing', 'SEO', 'Content Strategy', 'Analytics'], submittedAt: '2023-10-21T16:05:00Z', isGeneral: true },
    { id: 6, appId: 'APP-8407', name: 'David Kim', jobId: 'US1053', jobTitle: 'Data Engineer', skills: ['Python', 'GCP', 'BigQuery'], submittedAt: '2023-10-20T10:10:00Z', isGeneral: false },
    { id: 7, appId: 'APP-8408', name: 'Sophia Martinez', jobId: 'US1056', jobTitle: 'Frontend Developer', skills: ['Vue.js', 'JavaScript', 'CSS', 'HTML', 'Nuxt'], submittedAt: '2023-10-19T13:40:00Z', isGeneral: false },
    { id: 8, appId: 'APP-8409', name: 'Lucas Thompson', jobId: null, jobTitle: null, skills: ['Sales', 'B2B', 'CRM'], submittedAt: '2023-10-18T14:55:00Z', isGeneral: true },
    { id: 9, appId: 'APP-8410', name: 'Olivia Lee', jobId: 'US1054', jobTitle: 'Product Manager', skills: ['Scrum', 'Product Strategy', 'Analytics'], submittedAt: '2023-10-17T09:30:00Z', isGeneral: false },
    { id: 10, appId: 'APP-8411', name: 'William Brown', jobId: 'US1053', jobTitle: 'Data Engineer', skills: ['Java', 'Hadoop', 'Kafka', 'Scala'], submittedAt: '2023-10-16T15:20:00Z', isGeneral: false },
    { id: 11, appId: 'APP-8412', name: 'Mia Garcia', jobId: null, jobTitle: null, skills: ['HR', 'Recruiting', 'Onboarding'], submittedAt: '2023-10-15T11:15:00Z', isGeneral: true },
    { id: 12, appId: 'APP-8413', name: 'Benjamin Davis', jobId: 'US1055', jobTitle: 'UX Designer', skills: ['Sketch', 'InVision', 'Wireframing'], submittedAt: '2023-10-14T16:45:00Z', isGeneral: false },
].map(app => {
    const [firstName, ...lastNameParts] = app.name.split(' ');
    return {
        ...app,
        firstName,
        lastName: lastNameParts.join(' '),
        email: `${firstName.toLowerCase()}@example.com`,
        phone: '555-123-4567',
        city: 'New York',
        stateProvince: 'NY',
        linkedin: `linkedin.com/in/${firstName.toLowerCase()}`,
        github: `github.com/${firstName.toLowerCase()}`,
        experience: [{ company: 'Previous Corp', jobTitle: 'Software Engineer', startDate: '2020-01', endDate: '2023-01', current: false, location: 'Remote', description: 'Handled various tasks.' }],
        education: [{ institution: 'State University', degree: 'BS', degreeType: 'Bachelor', fieldOfStudy: 'Computer Science', startDate: '2016-08', endDate: '2020-05', current: false, gpa: '3.8', location: 'City' }],
        documents: { resume: 'resume.pdf', coverLetter: '', additional: [] },
        workAuth: 'US Citizen',
        visaSponsorship: 'No',
        additionalInfo: '',
        termsAccepted: true
    };
});

const normalizeApplicant = (application) => {
    const job = application.job_listing || {};
    const skills = typeof application.skills === 'string'
        ? application.skills.split(',').map(skill => skill.trim()).filter(Boolean)
        : (application.skills || []);
    return {
        id: application.application_id,
        appId: String(application.application_id),
        name: `${application.first_name || ''} ${application.last_name || ''}`.trim(),
        firstName: application.first_name || '',
        lastName: application.last_name || '',
        email: application.email || '',
        phone: application.phone_number || '',
        city: application.city || '',
        stateProvince: application.state_province || '',
        linkedin: application.linkedin_profile || '',
        github: application.github_profile || '',
        jobId: job?.job_id_number || String(job?.job_listing_id || ''),
        jobTitle: job?.job_title || application.interested_role || '',
        companyName: job.company_name || '',
        skills,
        submittedAt: application.submitted_at,
        interestedRole: application.interested_role || '',
        isGeneral: application.application_type === 'talent_pool' || !job?.job_listing_id,
        experience: (application.work_experiences || []).map(exp => ({
            id: exp.experience_id,
            company: exp.company_name || '',
            jobTitle: exp.job_title || '',
            startDate: exp.start_date || '',
            endDate: exp.end_date || '',
            current: Boolean(exp.is_current),
            location: exp.location || '',
            description: exp.description || '',
        })),
        education: (application.educations || []).map(edu => ({
            id: edu.education_id,
            institution: edu.institution_name || '',
            degree: edu.degree || '',
            degreeType: edu.degree_type || '',
            fieldOfStudy: edu.field_of_study || '',
            startDate: edu.start_date || '',
            endDate: edu.end_date || '',
            current: Boolean(edu.is_current),
            gpa: edu.gpa ?? '',
            location: edu.location || '',
        })),
        documents: {
            resume: application.resume_filename || '',
            resumeUrl: application.has_resume ? application.resume_download_url : '',
            coverLetter: application.cover_letter_filename || '',
            coverLetterUrl: application.has_cover_letter ? application.cover_letter_download_url : '',
            additional: application.additional_documents || [],
        },
        workAuth: application.work_authorization || '',
        visaSponsorship: application.requires_sponsorship === null || application.requires_sponsorship === undefined
            ? ''
            : application.requires_sponsorship ? 'Yes' : 'No',
        additionalInfo: application.additional_questions_response || '',
        termsAccepted: Boolean(application.terms_accepted),
        emailVerified: Boolean(application.email_verified),
        applicationStatus: application.application_status || '',
    };
};

const JobMatch = ({ applicant }) => {
    const [jobData, setJobData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { localJobs } = useJobContext();

    useEffect(() => {
        if (applicant.isGeneral || !applicant.jobId) {
            setLoading(false);
            return;
        }

        const matchIdStr = applicant.jobId.replace('US', '');
        const matchId = parseInt(matchIdStr, 10) - 1000;

        let matched = localJobs?.find(j => j.job_listing_id === matchId);
        if (matched) {
            setJobData(matched);
            setLoading(false);
            return;
        }

        // Fallback mock data for demo since backend might not be running
        const MOCK_JOBS = {
            53: {
                job_listing_id: 53,
                job_title: 'Data Engineer',
                job_description: 'We are looking for a Data Engineer with strong Python, SQL, and AWS experience. You will build data pipelines using Spark and collaborate with cross-functional teams in an Agile environment. Ensure data quality and optimize analytics workflows.',
                job_category: ['Engineering', 'Data'],
                job_work_type: ['Full-time', 'Remote']
            },
            54: {
                job_listing_id: 54,
                job_title: 'Product Manager',
                job_description: 'Seeking a Product Manager to lead Agile teams. Experience with Jira, Roadmapping, and Analytics required. Work closely with UI/UX and Engineering to deliver product strategy.',
                job_category: ['Product', 'Management'],
                job_work_type: ['Full-time']
            },
            55: {
                job_listing_id: 55,
                job_title: 'UX Designer',
                job_description: 'Looking for a UX Designer skilled in Figma, Prototyping, and User Research. Create Wireframing and design specs using Sketch or InVision.',
                job_category: ['Design', 'UI/UX'],
                job_work_type: ['Contract']
            }
        };

        axios.get(apiUrl('/career/job-listings/'))
            .then(res => {
                if (res.data && res.data.job_listings) {
                    const found = res.data.job_listings.find(j => j.job_listing_id === matchId);
                    if (found) {
                        setJobData(found);
                    } else {
                        setJobData(MOCK_JOBS[matchId] || null);
                    }
                } else {
                    setJobData(MOCK_JOBS[matchId] || null);
                }
            })
            .catch(() => {
                setJobData(MOCK_JOBS[matchId] || null);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [applicant.jobId, applicant.isGeneral, localJobs]);

    if (applicant.isGeneral) return null;
    if (loading) return <div className="text-sm text-gray-500 animate-pulse bg-gray-800 p-4 rounded-xl border border-gray-700">Calculating match...</div>;
    if (!jobData) return null;

    // 1. Candidate blob
    const candidateBlob = [
        ...(applicant.skills || []),
        ...(applicant.experience || []).map(e => e.description),
        ...(applicant.education || []).map(e => e.fieldOfStudy)
    ].join(' ').toLowerCase().replace(/[^\w\s.-]/g, ' ');

    // 2. Job blob
    const extractLabels = (field) => {
        if (!field) return [];
        if (Array.isArray(field)) return field.map(i => i && typeof i === 'object' ? (i.name||i.label||'') : String(i)).filter(Boolean);
        if (typeof field === 'string') return field.split(',').map(s => s.trim()).filter(Boolean);
        return [String(field)];
    };
    
    const jobCategories = extractLabels(jobData.job_category);
    const jobTypes = extractLabels(jobData.job_work_type);
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = jobData.job_description || '';
    const plainDesc = tempDiv.textContent || tempDiv.innerText || '';

    const jobBlob = [
        plainDesc,
        ...jobCategories,
        ...jobTypes
    ].join(' ');

    // 3. Keyword extraction
    const TECH_KEYWORDS = ['python', 'sql', 'aws', 'spark', 'react', 'typescript', 'node.js', 'agile', 'jira', 'figma', 'gcp', 'vue.js', 'javascript', 'css', 'html', 'nuxt', 'java', 'hadoop', 'kafka', 'scala', 'docker', 'kubernetes', 'azure', 'ci/cd', 'machine learning', 'data engineering', 'analytics', 'marketing', 'seo', 'scrum', 'ui/ux', 'api', 'rest', 'graphql'];
    const STOP_WORDS = new Set(['the', 'and', 'with', 'for', 'a', 'an', 'in', 'on', 'to', 'of', 'is', 'are', 'we', 'you', 'they', 'this', 'that', 'our', 'your', 'or', 'as', 'be', 'by', 'at', 'from']);

    const keywords = new Set();
    
    const lowerJob = jobBlob.toLowerCase();
    TECH_KEYWORDS.forEach(kw => {
        if (lowerJob.includes(kw)) keywords.add(kw);
    });

    [...jobCategories, ...jobTypes].forEach(kw => {
        if (kw.length > 2) keywords.add(kw.toLowerCase());
    });

    const capMatches = jobBlob.match(/\b[A-Z][a-z]{2,}\b/g) || [];
    capMatches.forEach(w => {
        const lower = w.toLowerCase();
        if (!STOP_WORDS.has(lower)) {
            keywords.add(lower);
        }
    });

    const jobKeywords = Array.from(keywords).filter(k => k.length > 2);

    // 4. Matching logic
    const matched = [];
    const missing = [];
    
    jobKeywords.forEach(kw => {
        if (candidateBlob.includes(kw)) {
            matched.push(kw);
        } else {
            missing.push(kw);
        }
    });

    const total = matched.length + missing.length;
    const matchPercentage = total === 0 ? 0 : Math.round((matched.length / total) * 100);

    let colorClass = 'text-red-400 bg-red-400/10 border-red-400/20';
    if (matchPercentage >= 70) colorClass = 'text-green-400 bg-green-400/10 border-green-400/20';
    else if (matchPercentage >= 40) colorClass = 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';

    return (
        <section className="bg-gray-800 p-4 rounded-xl border border-gray-700">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-700">
                <h3 className="text-lg font-bold text-white">Job Match</h3>
                {total > 0 && (
                    <span className={`px-3 py-1 rounded-full text-sm font-bold border ${colorClass}`}>
                        {matchPercentage}% Match
                    </span>
                )}
            </div>
            
            {total === 0 ? (
                <p className="text-sm text-gray-500">Not enough data to calculate match.</p>
            ) : (
                <div className="space-y-4">
                    <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2">Matched Keywords</h4>
                        <div className="flex flex-wrap gap-2">
                            {matched.length > 0 ? matched.map((kw, i) => (
                                <span key={i} className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-sm text-green-400 capitalize">
                                    {kw}
                                </span>
                            )) : <span className="text-sm text-gray-500">None</span>}
                        </div>
                    </div>
                    <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2">Missing Keywords</h4>
                        <div className="flex flex-wrap gap-2">
                            {missing.length > 0 ? missing.map((kw, i) => (
                                <span key={i} className="px-3 py-1 bg-gray-800 border border-gray-600 rounded-full text-sm text-gray-400 capitalize">
                                    {kw}
                                </span>
                            )) : <span className="text-sm text-gray-500">None</span>}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

const ApplicantDetailModal = ({ applicant, onClose, onSave }) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const [formData, setFormData] = useState({ ...applicant, skills: applicant.skills.join(', ') });

    const handleInputChange = (e, section, index, field) => {
        if (section) {
            const newSection = [...formData[section]];
            newSection[index][field] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
            setFormData({ ...formData, [section]: newSection });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
        }
    };

    const handleSave = async () => {
        await onSave({ ...formData, name: `${formData.firstName} ${formData.lastName}`, skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean) });
        setIsEditMode(false);
    };

    const formatDateStr = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-3xl bg-gray-900 h-full shadow-2xl flex flex-col border-l border-gray-700 overflow-hidden animate-in slide-in-from-right duration-300">
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-700 bg-gray-800">
                    <div>
                        <h2 className="text-xl font-bold text-white">{isEditMode ? 'Edit Application' : 'Application Details'}</h2>
                        <p className="text-sm text-gray-400">ID: {applicant.appId} • Submitted: {formatDateStr(applicant.submittedAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {!isEditMode ? (
                            <button onClick={() => setIsEditMode(true)} className="flex items-center gap-2 px-3 py-1.5 bg-[#4E4FEB] text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                                <Edit2 className="w-4 h-4" /> Edit
                            </button>
                        ) : (
                            <>
                                <button onClick={() => { setFormData({ ...applicant, skills: applicant.skills.join(', ') }); setIsEditMode(false); }} className="flex items-center gap-2 px-3 py-1.5 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
                                    <XCircle className="w-4 h-4" /> Cancel
                                </button>
                                <button onClick={handleSave} className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors text-sm font-medium">
                                    <Save className="w-4 h-4" /> Save
                                </button>
                            </>
                        )}
                        <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white rounded-md hover:bg-gray-700 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 text-gray-300 space-y-8 custom-scrollbar">
                    
                    {/* Status & Applied For */}
                    <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Application Status</h3>
                        <div className="flex gap-4 items-center">
                            <div>
                                <span className="block text-xs text-gray-500">Applied For</span>
                                <span className="font-medium text-white">
                                    {applicant.isGeneral
                                        ? `General Talent Pool${applicant.interestedRole ? ` — ${applicant.interestedRole}` : ''}`
                                        : `${applicant.jobId} — ${applicant.jobTitle}`}
                                </span>
                            </div>
                            <div className="border-l border-gray-700 pl-4">
                                <span className="block text-xs text-gray-500">Terms Accepted</span>
                                <span className="font-medium text-green-400">{applicant.termsAccepted ? 'Yes' : 'No'}</span>
                            </div>
                            <div className="border-l border-gray-700 pl-4">
                                <span className="block text-xs text-gray-500">Application Status</span>
                                <span className="font-medium text-white">{applicant.applicationStatus || '-'}</span>
                            </div>
                            <div className="border-l border-gray-700 pl-4">
                                <span className="block text-xs text-gray-500">Email Verified</span>
                                <span className="font-medium text-green-400">{applicant.emailVerified ? 'Yes' : 'No'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Personal Info */}
                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Personal Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {['firstName', 'lastName', 'email', 'phone', 'city', 'stateProvince', 'linkedin', 'github'].map(field => (
                                <div key={field}>
                                    <label className="block text-sm font-medium text-gray-400 mb-1 capitalize">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
                                    {isEditMode ? (
                                        <input name={field} value={formData[field]} onChange={handleInputChange} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4E4FEB]" />
                                    ) : (
                                        <div className="text-white bg-gray-800/50 px-3 py-2 rounded-lg border border-transparent min-h-[38px] flex items-center">{applicant[field] || '-'}</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Skills */}
                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Skills</h3>
                        {isEditMode ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Comma separated skills</label>
                                <textarea name="skills" value={formData.skills} onChange={handleInputChange} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4E4FEB]" rows="2" />
                            </div>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {applicant.skills.map((skill, i) => (
                                    <span key={i} className="px-3 py-1 bg-gray-800 border border-gray-700 rounded-full text-sm text-gray-300">{skill}</span>
                                ))}
                            </div>
                        )}
                    </section>

                    {!isEditMode && !applicant.isGeneral && <JobMatch applicant={applicant} />}

                    {/* Experience */}
                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Work Experience</h3>
                        {formData.experience.map((exp, i) => (
                            <div key={i} className="bg-gray-800 p-4 rounded-xl border border-gray-700 mb-4">
                                {isEditMode ? (
                                    <div className="grid grid-cols-2 gap-4">
                                        <input placeholder="Company" value={exp.company} onChange={e => handleInputChange(e, 'experience', i, 'company')} className="col-span-2 md:col-span-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                        <input placeholder="Job Title" value={exp.jobTitle} onChange={e => handleInputChange(e, 'experience', i, 'jobTitle')} className="col-span-2 md:col-span-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                        <input type="date" value={exp.startDate} onChange={e => handleInputChange(e, 'experience', i, 'startDate')} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" />
                                        <div className="flex items-center gap-2">
                                            <input type="date" value={exp.endDate} onChange={e => handleInputChange(e, 'experience', i, 'endDate')} disabled={exp.current} className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm disabled:opacity-50" />
                                            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={exp.current} onChange={e => handleInputChange(e, 'experience', i, 'current')} /> Current</label>
                                        </div>
                                        <input placeholder="Location" value={exp.location} onChange={e => handleInputChange(e, 'experience', i, 'location')} className="col-span-2 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                        <textarea placeholder="Description" value={exp.description} onChange={e => handleInputChange(e, 'experience', i, 'description')} className="col-span-2 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" rows="2" />
                                    </div>
                                ) : (
                                    <div>
                                        <h4 className="font-bold text-white text-lg">{exp.jobTitle} <span className="text-[#4E4FEB]">@ {exp.company}</span></h4>
                                        <p className="text-sm text-gray-400 mb-2">{exp.startDate} - {exp.current ? 'Present' : exp.endDate} | {exp.location}</p>
                                        <p className="text-gray-300 text-sm whitespace-pre-wrap">{exp.description}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                        {formData.experience.length === 0 && <p className="text-gray-500 text-sm">No work experience added.</p>}
                    </section>

                    {/* Education */}
                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Education</h3>
                        {formData.education.map((edu, i) => (
                            <div key={i} className="bg-gray-800 p-4 rounded-xl border border-gray-700 mb-4">
                                {isEditMode ? (
                                    <div className="grid grid-cols-2 gap-4">
                                        <input placeholder="Institution" value={edu.institution} onChange={e => handleInputChange(e, 'education', i, 'institution')} className="col-span-2 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                        <select value={edu.degreeType} onChange={e => handleInputChange(e, 'education', i, 'degreeType')} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white">
                                            <option value="">Type...</option><option>Associate</option><option>Bachelor</option><option>Master</option><option>Doctorate</option>
                                        </select>
                                        <input placeholder="Degree (e.g. BS)" value={edu.degree} onChange={e => handleInputChange(e, 'education', i, 'degree')} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                        <input placeholder="Field of Study" value={edu.fieldOfStudy} onChange={e => handleInputChange(e, 'education', i, 'fieldOfStudy')} className="col-span-2 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                        <input type="date" value={edu.startDate} onChange={e => handleInputChange(e, 'education', i, 'startDate')} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" />
                                        <div className="flex items-center gap-2">
                                            <input type="date" value={edu.endDate} onChange={e => handleInputChange(e, 'education', i, 'endDate')} disabled={edu.current} className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm disabled:opacity-50" />
                                            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={edu.current} onChange={e => handleInputChange(e, 'education', i, 'current')} /> Current</label>
                                        </div>
                                        <input placeholder="GPA" value={edu.gpa} onChange={e => handleInputChange(e, 'education', i, 'gpa')} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                        <input placeholder="Location" value={edu.location} onChange={e => handleInputChange(e, 'education', i, 'location')} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
                                    </div>
                                ) : (
                                    <div>
                                        <h4 className="font-bold text-white text-lg">{edu.degree} in {edu.fieldOfStudy}</h4>
                                        <p className="text-sm text-[#4E4FEB] font-medium mb-1">{edu.institution} <span className="text-gray-400">({edu.degreeType})</span></p>
                                        <p className="text-sm text-gray-400">{edu.startDate} - {edu.current ? 'Present' : edu.endDate} | GPA: {edu.gpa}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                        {formData.education.length === 0 && <p className="text-gray-500 text-sm">No education added.</p>}
                    </section>

                    {/* Work Auth */}
                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Questions & Authorization</h3>
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Work Authorization</label>
                                {isEditMode ? (
                                    <select name="workAuth" value={formData.workAuth} onChange={handleInputChange} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4E4FEB]">
                                        <option value="">Select...</option><option>US Citizen</option><option>Green Card</option><option>H1B Visa</option><option>OPT</option><option>Other</option>
                                    </select>
                                ) : (
                                    <div className="text-white">{applicant.workAuth || '-'}</div>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Requires Visa Sponsorship?</label>
                                {isEditMode ? (
                                    <div className="flex gap-4 mt-2">
                                        <label className="flex items-center gap-2"><input type="radio" name="visaSponsorship" value="Yes" checked={formData.visaSponsorship === 'Yes'} onChange={handleInputChange} /> Yes</label>
                                        <label className="flex items-center gap-2"><input type="radio" name="visaSponsorship" value="No" checked={formData.visaSponsorship === 'No'} onChange={handleInputChange} /> No</label>
                                    </div>
                                ) : (
                                    <div className="text-white">{applicant.visaSponsorship || '-'}</div>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Additional Information</label>
                                {isEditMode ? (
                                    <textarea name="additionalInfo" value={formData.additionalInfo} onChange={handleInputChange} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#4E4FEB]" rows="3" />
                                ) : (
                                    <div className="text-white whitespace-pre-wrap">{applicant.additionalInfo || '-'}</div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Documents */}
                    <section>
                        <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Documents</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {['resume', 'coverLetter'].map(doc => (
                                <div key={doc} className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl border border-gray-700">
                                    <FileText className="w-8 h-8 text-[#4E4FEB]" />
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-xs text-gray-400 capitalize">{doc.replace(/([A-Z])/g, ' $1').trim()}</p>
                                        {isEditMode ? (
                                            <input type="file" className="text-xs text-gray-300 w-full" />
                                        ) : (
                                            applicant.documents[`${doc}Url`] ? (
                                                <a href={applicant.documents[`${doc}Url`]} className="text-sm text-blue-400 hover:underline truncate block">{applicant.documents[doc]}</a>
                                            ) : (
                                                <span className="text-sm text-gray-400 truncate block">{applicant.documents[doc] || 'Not provided'}</span>
                                            )
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {applicant.documents.additional?.length > 0 && (
                            <div className="mt-4 space-y-2">
                                <p className="text-xs text-gray-400 uppercase tracking-wider">Additional Documents</p>
                                {applicant.documents.additional.map(document => (
                                    <a key={document.document_id} href={document.download_url} className="flex items-center gap-2 text-sm text-blue-400 hover:underline">
                                        <FileText className="w-4 h-4" /> {document.filename}
                                    </a>
                                ))}
                            </div>
                        )}
                    </section>

                </div>
            </div>
        </div>
    );
};

export default function Applicants() {
    const [applicants, setApplicants] = useState([]);
    const [loadingApplicants, setLoadingApplicants] = useState(true);
    const [applicantLoadError, setApplicantLoadError] = useState('');
    const [selectedApplicant, setSelectedApplicant] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('all'); // all, job, general
    const [selectedRows, setSelectedRows] = useState([]);
    const [deletingApplicantId, setDeletingApplicantId] = useState(null);
    const [deleteConfirmationApplicant, setDeleteConfirmationApplicant] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        let isMounted = true;
        const loadApplicants = async () => {
            try {
                const response = await fetch(apiUrl('/career/applications/'));
                const data = await readJsonResponse(response);
                if (!response.ok) throw new Error(data.error || 'Unable to load applicants.');
                if (isMounted) {
                    setApplicants((data.applications || []).map(normalizeApplicant));
                    setApplicantLoadError('');
                }
            } catch (error) {
                if (isMounted) setApplicantLoadError(error.message || 'Unable to load applicants.');
            } finally {
                if (isMounted) setLoadingApplicants(false);
            }
        };
        loadApplicants();
        return () => { isMounted = false; };
    }, []);

    // Debounce search
    React.useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 300);
        return () => clearTimeout(handler);
    }, [searchQuery]);

    // Computed counts
    const allCount = applicants.length;
    const jobCount = applicants.filter(a => !a.isGeneral).length;
    const generalCount = applicants.filter(a => a.isGeneral).length;

    const displayApplicants = useMemo(() => {
        return applicants.filter((app) => {
            // Tab filtering
            if (activeTab === 'job' && app.isGeneral) return false;
            if (activeTab === 'general' && !app.isGeneral) return false;

            // Search Logic
            if (debouncedSearchQuery) {
                let match = false;
                try {
                    const regex = new RegExp(debouncedSearchQuery, 'i');
                    match = regex.test(app.name) || 
                            regex.test(app.appId) || 
                            (app.jobId && regex.test(app.jobId)) ||
                            app.skills.some(skill => regex.test(skill));
                } catch (e) {
                    const query = debouncedSearchQuery.toLowerCase();
                    match = app.name.toLowerCase().includes(query) ||
                            app.appId.toLowerCase().includes(query) ||
                            (app.jobId && app.jobId.toLowerCase().includes(query)) ||
                            app.skills.some(skill => skill.toLowerCase().includes(query));
                }
                if (!match) return false;
            }
            return true;
        });
    }, [applicants, debouncedSearchQuery, activeTab]);

    const activeTotalItems = displayApplicants.length;
    const totalPages = Math.max(1, Math.ceil(activeTotalItems / itemsPerPage));

    React.useEffect(() => {
        setCurrentPage(1);
    }, [displayApplicants.length, activeTab]);

    const paginatedApplicants = displayApplicants.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) setCurrentPage(newPage);
    };

    const toggleAllRows = () => {
        if (selectedRows.length === displayApplicants.length && displayApplicants.length > 0) {
            setSelectedRows([]);
        } else {
            setSelectedRows(displayApplicants.map(app => app.id));
        }
    };

    const toggleRowSelection = (id) => {
        setSelectedRows(prev => prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]);
    };

    const handleDeleteApplicant = async (applicant) => {
        setDeleteConfirmationApplicant(null);
        setDeletingApplicantId(applicant.id);
        try {
            const response = await fetch(apiUrl(`/career/applications/${applicant.id}/delete/`), {
                method: 'DELETE',
            });
            const data = await readJsonResponse(response);
            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Unable to delete applicant.');
            }

            setApplicants(prev => prev.filter(existingApplicant => existingApplicant.id !== applicant.id));
            setSelectedRows(prev => prev.filter(rowId => rowId !== applicant.id));
            setSelectedApplicant(current => current?.id === applicant.id ? null : current);
        } catch (error) {
            window.alert(error.message || 'Unable to delete applicant.');
        } finally {
            setDeletingApplicantId(null);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false };
        return date.toLocaleDateString('en-US', options).replace(',', '');
    };

    const getInitials = (name) => {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const getAvatarColor = (name) => {
        const colors = [
            'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-green-500', 
            'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500', 'bg-blue-500', 
            'bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 
            'bg-pink-500', 'bg-rose-500'
        ];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    };

    return (
        <div className="min-h-screen bg-gray-900 font-sans text-gray-100 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto pt-24">
                {/* Page Header */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold text-white tracking-tight">Applicants</h1>
                            <span className="bg-gray-800 text-gray-300 text-xs font-medium px-2.5 py-1 rounded-full border border-gray-700">
                                {allCount} applications
                            </span>
                        </div>
                        <p className="text-gray-400 text-sm max-w-2xl">
                            Review and manage incoming candidate applications across all active requisitions and the general talent pool.
                        </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                        <div className="relative w-full sm:w-80">
                            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input 
                                type="text" 
                                placeholder="Search applicants, skills, or job IDs..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-gray-800 text-gray-300 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#4E4FEB] focus:ring-1 focus:ring-[#4E4FEB] transition-colors"
                            />
                        </div>
                        <button className="bg-transparent text-gray-300 px-4 py-2 rounded-lg border border-gray-600 hover:bg-gray-800 transition-colors flex items-center gap-2 text-sm font-medium whitespace-nowrap w-full sm:w-auto justify-center">
                            <Filter className="w-4 h-4" />
                            Filter
                        </button>
                    </div>
                </div>

                {/* Tabs Row */}
                <div className="flex items-center gap-8 border-b border-gray-800 mb-6">
                    <button 
                        onClick={() => setActiveTab('all')}
                        className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'all' ? 'text-[#4E4FEB] border-[#4E4FEB]' : 'text-gray-400 border-transparent hover:text-gray-200 hover:border-gray-600'}`}
                    >
                        All Applications <span className="ml-1 opacity-60">({allCount})</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('job')}
                        className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'job' ? 'text-[#4E4FEB] border-[#4E4FEB]' : 'text-gray-400 border-transparent hover:text-gray-200 hover:border-gray-600'}`}
                    >
                        Applied to Job <span className="ml-1 opacity-60">({jobCount})</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('general')}
                        className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'general' ? 'text-[#4E4FEB] border-[#4E4FEB]' : 'text-gray-400 border-transparent hover:text-gray-200 hover:border-gray-600'}`}
                    >
                        General Talent Pool <span className="ml-1 opacity-60">({generalCount})</span>
                    </button>
                </div>

                {/* Data Table */}
                <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-700 bg-gray-800/50 text-xs uppercase tracking-wider text-gray-400">
                                    <th className="py-4 px-4 w-12">
                                        <input 
                                            type="checkbox" 
                                            className="rounded bg-gray-900 border-gray-600 text-[#4E4FEB] focus:ring-[#4E4FEB]"
                                            checked={displayApplicants.length > 0 && selectedRows.length === displayApplicants.length}
                                            onChange={toggleAllRows}
                                        />
                                    </th>
                                    <th className="py-4 px-4 font-semibold">Candidate Name</th>
                                    <th className="py-4 px-4 font-semibold">App ID</th>
                                    <th className="py-4 px-4 font-semibold">Applied For</th>
                                    <th className="py-4 px-4 font-semibold">Skills</th>
                                    <th className="py-4 px-4 font-semibold">Submitted</th>
                                    <th className="py-4 px-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700/50 text-sm">
                                {loadingApplicants ? (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center text-gray-400">Loading applicants...</td>
                                    </tr>
                                ) : applicantLoadError ? (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center text-red-300">{applicantLoadError}</td>
                                    </tr>
                                ) : displayApplicants.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center text-gray-400">
                                            {debouncedSearchQuery ? `No applicants found matching '${debouncedSearchQuery}'` : 'No applicants found.'}
                                        </td>
                                    </tr>
                                ) : paginatedApplicants.map((app) => (
                                    <tr 
                                        key={app.id} 
                                        className="hover:bg-gray-700/50 transition-colors cursor-pointer"
                                        onClick={() => setSelectedApplicant(app)}
                                    >
                                        <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                                            <input 
                                                type="checkbox" 
                                                className="rounded bg-gray-900 border-gray-600 text-[#4E4FEB] focus:ring-[#4E4FEB]"
                                                checked={selectedRows.includes(app.id)}
                                                onChange={() => toggleRowSelection(app.id)}
                                            />
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(app.name)}`}>
                                                    {getInitials(app.name)}
                                                </div>
                                                <span className="font-bold text-white">{app.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className="text-gray-400 font-mono text-xs">#{app.appId}</span>
                                        </td>
                                        <td className="py-4 px-4">
                                            {app.isGeneral ? (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-700/50 text-gray-300 border border-gray-600">
                                                    General Talent Pool{app.interestedRole ? ` — ${app.interestedRole}` : ''}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#4E4FEB]/10 text-[#4E4FEB] border border-[#4E4FEB]/20">
                                                    {app.jobId} — {app.jobTitle}
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                {app.skills.slice(0, 2).map((skill, i) => (
                                                    <span key={i} className="px-2 py-0.5 rounded-md bg-gray-700 text-gray-300 text-xs border border-gray-600">
                                                        {skill}
                                                    </span>
                                                ))}
                                                {app.skills.length > 2 && (
                                                    <span className="px-2 py-0.5 rounded-md bg-gray-800 text-gray-400 text-xs border border-gray-700">
                                                        +{app.skills.length - 2}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className="text-gray-400 text-xs">{formatDate(app.submittedAt)}</span>
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <button
                                                type="button"
                                                aria-label={`Delete ${app.name}`}
                                                title="Delete applicant"
                                                disabled={deletingApplicantId === app.id}
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    setDeleteConfirmationApplicant(app);
                                                }}
                                                className="p-1.5 text-gray-400 hover:text-red-400 rounded-md hover:bg-red-500/10 transition-colors disabled:opacity-50"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Table Footer / Pagination */}
                    {displayApplicants.length > 0 && (
                        <div className="border-t border-gray-700 p-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm bg-gray-800/80">
                            <div className="text-gray-400">
                                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, activeTotalItems)} of {activeTotalItems} entries
                            </div>
                            <div className="flex items-center gap-1">
                                <button onClick={() => handlePageChange(1)} disabled={currentPage === 1} className="p-1.5 rounded-md hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronsLeft className="w-4 h-4" />
                                </button>
                                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="p-1.5 rounded-md hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <div className="flex items-center gap-1 mx-2">
                                    {/* Pagination Numbers (simplified for demo) */}
                                    {Array.from({ length: totalPages }).map((_, i) => {
                                        const page = i + 1;
                                        // Show first, last, and pages around current
                                        if (page === 1 || page === totalPages || Math.abs(currentPage - page) <= 1) {
                                            return (
                                                <button 
                                                    key={page}
                                                    onClick={() => handlePageChange(page)}
                                                    className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${currentPage === page ? 'bg-[#4E4FEB] text-white font-medium' : 'text-gray-400 hover:bg-gray-700'}`}
                                                >
                                                    {page}
                                                </button>
                                            );
                                        } else if (page === 2 && currentPage > 3 || page === totalPages - 1 && currentPage < totalPages - 2) {
                                            return <span key={page} className="text-gray-500 px-1">...</span>;
                                        }
                                        return null;
                                    })}
                                </div>
                                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="p-1.5 rounded-md hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                                <button onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages} className="p-1.5 rounded-md hover:bg-gray-700 text-gray-400 disabled:opacity-50 transition-colors">
                                    <ChevronsRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {selectedApplicant && (
                <ApplicantDetailModal 
                    applicant={selectedApplicant} 
                    onClose={() => setSelectedApplicant(null)} 
                    onSave={async (updatedApp) => {
                        const response = await fetch(apiUrl(`/career/applications/${updatedApp.id}/update/`), {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                first_name: updatedApp.firstName,
                                last_name: updatedApp.lastName,
                                email: updatedApp.email,
                                phone_number: updatedApp.phone,
                                city: updatedApp.city,
                                state_province: updatedApp.stateProvince,
                                linkedin_profile: updatedApp.linkedin,
                                github_profile: updatedApp.github,
                                skills: updatedApp.skills.join(', '),
                                work_authorization: updatedApp.workAuth,
                                requires_sponsorship: updatedApp.visaSponsorship,
                                additional_questions_response: updatedApp.additionalInfo,
                                work_experiences: updatedApp.experience.map(exp => ({
                                    company_name: exp.company,
                                    job_title: exp.jobTitle,
                                    start_date: exp.startDate || null,
                                    end_date: exp.endDate || null,
                                    is_current: exp.current,
                                    location: exp.location,
                                    description: exp.description,
                                })),
                                educations: updatedApp.education.map(edu => ({
                                    institution_name: edu.institution,
                                    degree: edu.degree,
                                    degree_type: edu.degreeType,
                                    field_of_study: edu.fieldOfStudy,
                                    start_date: edu.startDate || null,
                                    end_date: edu.endDate || null,
                                    is_current: edu.current,
                                    gpa: edu.gpa || null,
                                    location: edu.location,
                                })),
                            }),
                        });
                        const data = await response.json();
                        if (!response.ok || !data.success) {
                            throw new Error(data.error || 'Unable to save applicant changes.');
                        }
                        const savedApplicant = normalizeApplicant(data.application);
                        setApplicants(prev => prev.map(a => a.id === savedApplicant.id ? savedApplicant : a));
                        setSelectedApplicant(savedApplicant);
                    }}
                />
            )}
            {deleteConfirmationApplicant && (
                <div
                    className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-applicant-title"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setDeleteConfirmationApplicant(null);
                    }}
                >
                    <div className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
                        <div className="mb-5 flex items-start gap-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                                <Trash2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 id="delete-applicant-title" className="text-lg font-bold text-white">Delete applicant?</h2>
                                <p className="mt-1 text-sm leading-6 text-gray-400">
                                    This will permanently delete <span className="font-semibold text-gray-200">{deleteConfirmationApplicant.name || 'this applicant'}</span> and their application details. This action cannot be undone.
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 border-t border-gray-700 pt-5">
                            <button
                                type="button"
                                onClick={() => setDeleteConfirmationApplicant(null)}
                                className="rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDeleteApplicant(deleteConfirmationApplicant)}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                            >
                                Delete applicant
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
