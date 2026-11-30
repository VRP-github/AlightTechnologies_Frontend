import React, { useState, useRef, useEffect } from 'react';
// Import QRCodeCanvas from qrcode.react
import { QRCodeCanvas } from 'qrcode.react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Logo from './assets/logo.jpeg';

const QRCodeGenerator = () => {
    // 1. HOOKS & STATE
    const { user, logout, tokens } = useAuth();

    // Safely extract the token string (handles if tokens is null)
    const token = tokens?.token;

    const navigate = useNavigate();
    const qrRef = useRef();

    const [activeTab, setActiveTab] = useState('employee');
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    // Saving & Status State
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState({ type: '', text: '' });
    const [approvalStatus, setApprovalStatus] = useState('pending');

    // 2. FORM DATA
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        title: '',
        company: 'Strong Point',
        phone: '',
        email: '',
        personalLinkedin: '',
        companyWebsite: '',
        companyLinkedin: 'https://www.linkedin.com/company/strongpoint',
    });

    const companyDetails = {
        name: "Strong Point",
        website: "https://www.strongpoint.digital/",
        contactEmail: "info@strongpoint.digital",
        linkedinUrl: "https://www.linkedin.com/company/strongpoint"
    };

    // --- FETCH USER DATA ON MOUNT ---
    useEffect(() => {
        const fetchUserData = async () => {
            if (!token) {
                console.log("Waiting for token...");
                return;
            }

            try {
                console.log("Fetching with token:", token);

                // ✅ FIX APPLIED HERE:
                // Removed 'Pragma' and 'Cache-Control' headers to prevent CORS errors.
                // The ?t=${Date.now()} ensures we don't get cached stale data.
                const response = await fetch(`https://strongpointconsulting.com/wp-json/sp/v1/me?t=${Date.now()}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`Fetch failed: ${response.status} ${errText}`);
                }

                const data = await response.json();
                console.log("Full User Data:", data);

                // Normalize Status
                const rawStatus = data.approval_status || 'pending';
                const cleanStatus = rawStatus.toLowerCase().trim();
                setApprovalStatus(cleanStatus);

                // Update Form State
                setFormData(prevData => ({
                    ...prevData,
                    firstName: data.first_name_ || data.first_name || '',
                    lastName: data.last_name || '',
                    email: data.email || '',
                    title: data.job_title_ || '',
                    phone: data.mobile_number || '',
                    personalLinkedin: data.personal_linkedin || '',
                    companyLinkedin: data.company_linkedin || prevData.companyLinkedin,
                    company: 'Strong Point',
                    companyWebsite: 'https://www.strongpoint.digital/'
                }));

            } catch (error) {
                console.error("Error fetching user data:", error);
            }
        };

        fetchUserData();
    }, [token]);

    // --- DROPDOWN LOGIC ---
    useEffect(() => {
        const closeDropdown = (e) => {
            if (isProfileOpen && !e.target.closest('#profile-menu')) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', closeDropdown);
        return () => document.removeEventListener('mousedown', closeDropdown);
    }, [isProfileOpen]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'company' || name === 'companyLinkedin') return;
        setFormData({ ...formData, [name]: value });
    };

    // --- VCARD GENERATION ---
    const generateEmployeeVCard = () => {
        return `BEGIN:VCARD
VERSION:3.0
N:${formData.lastName};${formData.firstName};;;
FN:${formData.firstName} ${formData.lastName}
ORG:${formData.company}
TITLE:${formData.title}
TEL;TYPE=CELL,VOICE:${formData.phone}
EMAIL:${formData.email}
URL;TYPE=LinkedIn:${formData.personalLinkedin}
URL;TYPE=Website:${formData.companyWebsite}
URL;TYPE=Company LinkedIn:${formData.companyLinkedin}
END:VCARD`;
    };

    const generateCompanyVCard = () => {
        return `BEGIN:VCARD
VERSION:3.0
FN:${companyDetails.name}
ORG:${companyDetails.name}
EMAIL;TYPE=WORK,PREF:${companyDetails.contactEmail}
URL;TYPE=Website:${companyDetails.website}
URL;TYPE=LinkedIn:${companyDetails.linkedinUrl}
END:VCARD`;
    };

    const getCurrentQRValue = () => {
        return activeTab === 'employee' ? generateEmployeeVCard() : generateCompanyVCard();
    };

    const downloadQRCode = () => {
        if (activeTab === 'employee' && approvalStatus !== 'approved') return;
        const canvas = qrRef.current.querySelector('canvas');
        const url = canvas.toDataURL('image/png');
        const anchor = document.createElement('a');
        anchor.href = url;
        const filename = activeTab === 'employee'
            ? `${formData.firstName || 'contact'}_${formData.company || 'qr'}.png`
            : `${companyDetails.name.replace(/\s+/g, '_')}_Company_QR.png`;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
    };

    // --- SAVE LOGIC ---
    const handleSaveProfile = async () => {
        setIsSaving(true);
        setSaveMessage({ type: '', text: '' });

        try {
            const canvas = qrRef.current.querySelector('canvas');
            const imageBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            const imageFile = new File([imageBlob], 'qr_code.png', { type: 'image/png' });

            const dataToSend = new FormData();
            dataToSend.append('first_name_', formData.firstName);
            dataToSend.append('job_title_', formData.title);
            dataToSend.append('last_name', formData.lastName);
            dataToSend.append('email', formData.email);
            dataToSend.append('mobile_number', formData.phone);
            dataToSend.append('personal_linkedin', formData.personalLinkedin);
            dataToSend.append('company_linkedin', formData.companyLinkedin);
            dataToSend.append('saved_qr_image', imageFile);

            const response = await fetch('https://strongpointconsulting.com/wp-json/sp/v1/update-profile', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: dataToSend
            });

            if (!response.ok) throw new Error('Failed to save profile');

            setSaveMessage({ type: 'success', text: 'Profile saved! Waiting for Admin Approval.' });
            setApprovalStatus('pending');

        } catch (error) {
            console.error("Save Error:", error);
            setSaveMessage({ type: 'error', text: 'Error saving data. Please try again.' });
        } finally {
            setIsSaving(false);
        }
    };

    const getInitials = () => {
        if (user?.firstName && user?.lastName) return `${user.firstName[0]}${user.lastName[0]}`;
        if (user?.displayName) return user.displayName.slice(0, 2).toUpperCase();
        return "SP";
    };

    const isLocked = activeTab === 'employee' && approvalStatus !== 'approved';

    return (
        <div className="min-h-screen bg-gray-900 font-sans text-gray-100 relative">

            <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pt-24">
                <h1 className="text-4xl font-extrabold text-center text-white mb-10 tracking-tight">
                    Create Contact QR Code
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className={`bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700 ${activeTab === 'company' ? 'opacity-50 pointer-events-none grayscale' : ''} transition-all duration-300 flex flex-col`}>
                        <div className="flex justify-between items-center mb-6 border-b pb-2 border-gray-700">
                            <h2 className="text-2xl font-bold text-gray-100">Enter Details</h2>
                            {activeTab === 'company' && <span className="text-sm text-yellow-500 font-medium">Switch to Employee tab to edit</span>}
                        </div>

                        {activeTab === 'employee' && approvalStatus !== 'approved' && (
                            <div className="mb-6 p-4 rounded-lg border bg-yellow-900/30 border-yellow-600/50 text-yellow-200 text-sm flex items-start gap-3">
                                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                <div>
                                    <span className="font-bold">Pending Approval:</span> Update your details below and click submit. An admin will review your profile before your QR code goes live.
                                </div>
                            </div>
                        )}

                        <div className="space-y-5 flex-grow">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">First Name</label>
                                    <input name="firstName" value={formData.firstName} onChange={handleChange} className="w-full px-4 py-2 bg-gray-900 text-gray-100 placeholder-gray-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="John" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Last Name</label>
                                    <input name="lastName" value={formData.lastName} onChange={handleChange} className="w-full px-4 py-2 bg-gray-900 text-gray-100 placeholder-gray-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Doe" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Job Title</label>
                                    <input name="title" value={formData.title} onChange={handleChange} className="w-full px-4 py-2 bg-gray-900 text-gray-100 placeholder-gray-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Software Engineer" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1 text-gray-500">Company Name (Locked)</label>
                                    <input name="company" type="text" value={formData.company} disabled className="w-full px-4 py-2 bg-gray-800 text-gray-500 border border-gray-700 rounded-lg cursor-not-allowed" />
                                    <input type="hidden" name="company" value={formData.company} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Mobile Number</label>
                                <input name="phone" value={formData.phone} type="tel" onChange={handleChange} className="w-full px-4 py-2 bg-gray-900 text-gray-100 placeholder-gray-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="+1 555-012-3456" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Email ID</label>
                                <input name="email" value={formData.email} type="email" onChange={handleChange} className="w-full px-4 py-2 bg-gray-900 text-gray-100 placeholder-gray-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="john.doe@example.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Personal LinkedIn URL</label>
                                <input name="personalLinkedin" value={formData.personalLinkedin} type="url" onChange={handleChange} className="w-full px-4 py-2 bg-gray-900 text-gray-100 placeholder-gray-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="https://linkedin.com/in/johndoe" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Company Website</label>
                                <input name="companyWebsite" value={formData.companyWebsite} type="url" onChange={handleChange} className="w-full px-4 py-2 bg-gray-900 text-gray-100 placeholder-gray-400 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="https://www.example.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1 text-gray-500">Company LinkedIn URL (Locked)</label>
                                <input name="companyLinkedin" type="url" value={formData.companyLinkedin} disabled className="w-full px-4 py-2 bg-gray-800 text-gray-500 border border-gray-700 rounded-lg cursor-not-allowed" />
                                <input type="hidden" name="companyLinkedin" value={formData.companyLinkedin} />
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-700">
                            {saveMessage.text && (
                                <div className={`mb-4 px-4 py-2 rounded text-sm font-medium ${saveMessage.type === 'success' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>
                                    {saveMessage.text}
                                </div>
                            )}
                            <button
                                onClick={handleSaveProfile}
                                disabled={isSaving || activeTab === 'company'}
                                className={`w-full py-3 px-6 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all 
                                    ${isSaving ? 'bg-gray-600 cursor-wait' : 'bg-emerald-600 hover:bg-emerald-500 hover:-translate-y-0.5'}`}
                            >
                                {isSaving ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>
                                        Submit for Approval
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <div className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700 sticky top-10 text-center relative overflow-hidden">

                            {isLocked && (
                                <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
                                    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-2xl max-w-sm">
                                        <div className="w-16 h-16 bg-yellow-600/20 text-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-2">Waiting for Approval</h3>
                                        <p className="text-gray-400 text-sm mb-4">
                                            Your profile details have been saved. Once an administrator approves your changes, your QR code will be available here.
                                        </p>
                                        <p className="text-xs text-gray-500">You will receive an email upon approval.</p>
                                    </div>
                                </div>
                            )}

                            <div className="flex bg-gray-700 p-1 rounded-lg mb-8">
                                <button onClick={() => setActiveTab('employee')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'employee' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-200'}`}>Employee QR</button>
                                <button onClick={() => setActiveTab('company')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'company' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-200'}`}>Company QR</button>
                            </div>

                            <h2 className="text-2xl font-bold mb-8 text-gray-100">Live Preview</h2>

                            <div className="mb-8 p-6 bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl border border-gray-700 shadow-sm flex flex-col items-center">
                                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 overflow-hidden shadow-inner border border-gray-600">
                                    <img src={Logo} alt="Logo" className="w-full h-full object-cover" />
                                </div>

                                <h3 className="text-2xl font-bold text-gray-100 leading-tight">
                                    {activeTab === 'employee' ? (`${formData.firstName || 'First'} ${formData.lastName || 'Last'}`) : companyDetails.name}
                                </h3>
                                <p className="text-gray-300 font-medium mt-1 px-4">
                                    {activeTab === 'employee' ? (`${formData.title || 'Title'} ${formData.title && formData.company ? '•' : ''} ${formData.company}`) : "Company Profile"}
                                </p>
                            </div>

                            <div className="flex justify-center mb-6">
                                <div ref={qrRef} className="p-4 bg-white border-4 border-gray-700 rounded-xl shadow-lg inline-block">
                                    <QRCodeCanvas
                                        value={getCurrentQRValue()}
                                        size={256}
                                        bgColor={"#ffffff"}
                                        fgColor={"#000000"}
                                        level={"H"}
                                        imageSettings={{ src: Logo, height: 48, width: 48, excavate: true }}
                                    />
                                </div>
                            </div>

                            <button
                                onClick={downloadQRCode}
                                disabled={isLocked}
                                className={`w-full font-bold py-4 px-8 rounded-xl shadow-lg transform transition 
                                    ${isLocked
                                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                    : 'bg-[#4E4FEB] hover:bg-blue-700 text-white hover:-translate-y-1'
                                }`}
                            >
                                {isLocked ? 'Approval Pending' : `Download ${activeTab === 'employee' ? 'Employee' : 'Company'} QR Code`}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QRCodeGenerator;