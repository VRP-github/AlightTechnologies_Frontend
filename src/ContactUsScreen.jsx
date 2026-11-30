import React, { useState } from 'react';
import Logo from './assets/logo.png';
import BlurText from './components/design/BlurText.jsx';

const WP_API_BASE = import.meta.env.VITE_WP_API_BASE || '/api';

const ContactUsScreen = () => {
    const [formData, setFormData] = useState({
        name: '',
        contactNumber: '',
        email: '',
        message: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.name || !formData.contactNumber || !formData.email || !formData.message) {
            alert('Please fill in all required fields.');
            return;
        }

        setIsSubmitting(true);
        setErrorMessage('');

        try {
            const response = await fetch(`${WP_API_BASE}/submit-contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Show success toast
                setShowSuccess(true);

                // Reset form
                setFormData({
                    name: '',
                    contactNumber: '',
                    email: '',
                    message: ''
                });

                // Hide toast after 4 seconds
                setTimeout(() => {
                    setShowSuccess(false);
                }, 4000);
            } else {
                setErrorMessage(data.message || 'Failed to send message.');
                alert(data.message || 'Failed to send message.');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            setErrorMessage('Network error. Please try again.');
            alert('Network error. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="py-8 sm:py-12 mt-16 sm:mt-20 mb-10 sm:mb-20 bg-transparent">
            {/* Success Toast Notification */}
            {showSuccess && (
                <div className="fixed top-6 right-6 z-50 animate-slideIn">
                    <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl border border-emerald-400/30 backdrop-blur-xl flex items-center gap-4 min-w-[320px] animate-fadeIn">
                        {/* Success Icon */}
                        <div className="flex-shrink-0">
                            <div className="relative">
                                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-scaleIn">
                                    <svg className="w-7 h-7 text-white animate-checkmark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <div className="absolute inset-0 rounded-full bg-white/30 animate-ping"></div>
                            </div>
                        </div>

                        {/* Message Content */}
                        <div className="flex-1">
                            <h4 className="font-bold text-base mb-0.5">Message Sent Successfully!</h4>
                            <p className="text-sm text-emerald-50/90">We will get back to you shortly.</p>
                        </div>

                        {/* Close Button */}
                        <button onClick={() => setShowSuccess(false)} className="flex-shrink-0 text-white/80 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Progress Bar */}
                        <div className="absolute bottom-0 left-0 h-1 bg-white/30 rounded-b-2xl overflow-hidden w-full">
                            <div className="h-full bg-white animate-progressBar"></div>
                        </div>
                    </div>
                </div>
            )}

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 grid-cols-1 gap-x-16 gap-y-12">
                    {/* LEFT COLUMN: FORM */}
                    <div className="flex flex-col justify-center order-1 lg:order-1">
                        <div className="w-full">
                            <h4 className="text-[#4E4FEB] text-sm font-bold uppercase tracking-wide mb-2 lg:text-left text-center">
                                Contact Us
                            </h4>

                            <div className="flex justify-center lg:justify-start w-full mb-6 sm:mb-8">
                                <BlurText
                                    text="Reach Out To Us"
                                    delay={80}
                                    animateBy="words"
                                    direction="top"
                                    className="text-white font-manrope text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-center lg:text-left"
                                />
                            </div>

                            <form onSubmit={handleSubmit} className="max-w-sm mx-auto lg:max-w-full lg:mx-0">
                                {/* Name & Number */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-slate-300 text-xs font-medium mb-1.5 ml-1">Name <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className="w-full h-12 shadow-sm text-white placeholder-slate-500 bg-slate-800/80 text-sm font-normal rounded-xl border border-slate-700 focus:outline-none focus:border-[#4E4FEB] focus:ring-1 focus:ring-[#4E4FEB] transition-all px-4"
                                            placeholder="John Doe"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-slate-300 text-xs font-medium mb-1.5 ml-1">Contact Number <span className="text-red-500">*</span></label>
                                        <input
                                            type="tel"
                                            name="contactNumber"
                                            value={formData.contactNumber}
                                            onChange={handleInputChange}
                                            className="w-full h-12 shadow-sm text-white placeholder-slate-500 bg-slate-800/80 text-sm font-normal rounded-xl border border-slate-700 focus:outline-none focus:border-[#4E4FEB] focus:ring-1 focus:ring-[#4E4FEB] transition-all px-4"
                                            placeholder="+1 (555) 000-0000"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Email Field */}
                                <div className="mb-4">
                                    <label className="block text-slate-300 text-xs font-medium mb-1.5 ml-1">Email <span className="text-red-500">*</span></label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="w-full h-12 shadow-sm text-white placeholder-slate-500 bg-slate-800/80 text-sm font-normal rounded-xl border border-slate-700 focus:outline-none focus:border-[#4E4FEB] focus:ring-1 focus:ring-[#4E4FEB] transition-all px-4"
                                        placeholder="john@example.com"
                                        required
                                    />
                                </div>

                                {/* Message */}
                                <div className="mb-6">
                                    <label className="block text-slate-300 text-xs font-medium mb-1.5 ml-1">Message <span className="text-red-500">*</span></label>
                                    <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        className="w-full h-32 shadow-sm resize-none text-white placeholder-slate-500 bg-slate-800/80 text-sm font-normal leading-6 rounded-xl border border-slate-700 focus:outline-none focus:border-[#4E4FEB] focus:ring-1 focus:ring-[#4E4FEB] transition-all px-4 py-3"
                                        placeholder="How can we help you?"
                                        required
                                    ></textarea>
                                </div>

                                {/* Inline error message (if submission failed) */}
                                {errorMessage && (
                                    <p className="text-red-400 text-sm mb-4 text-center lg:text-left">{errorMessage}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-auto block mx-auto lg:mx-0 px-10 py-3.5 text-center text-white text-sm font-bold leading-6 rounded-full bg-[#4E4FEB] hover:bg-blue-600 shadow-lg shadow-blue-900/20 hover:shadow-xl transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'Sending...' : 'Submit Request'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: INFO CARD & BACKGROUND */}
                    <div className="relative w-full h-auto min-h-[450px] lg:h-full lg:min-h-[500px] flex items-center justify-center bg-cover bg-center rounded-3xl overflow-hidden order-2 lg:order-2"
                         style={{ backgroundImage: "url('https://pagedone.io/asset/uploads/1696245837.png')" }}>

                        <div className="absolute inset-0 bg-black/40"></div>

                        <div className="relative z-10 w-full px-4 py-8 lg:py-0">
                            {/* Glass Card */}
                            <div className="bg-slate-900/90 backdrop-blur-xl shadow-2xl p-6 sm:p-8 rounded-2xl border border-slate-700/50 max-w-sm mx-auto">
                                <img src={Logo} alt="Strong Point Consulting Logo" className="mb-6 h-16 sm:h-20 object-contain mx-auto lg:mx-0" />

                                <div className="space-y-6">
                                    <div className="text-center lg:text-left">
                                        <h5 className="text-[#4E4FEB] text-xs font-bold uppercase tracking-wide mb-1.5">Global Headquarters</h5>
                                        <p className="text-slate-300 text-sm leading-relaxed">
                                            1601 Bond St.<br />
                                            Suite 205<br />
                                            Naperville, IL 60563
                                        </p>
                                    </div>

                                    <div className="text-center lg:text-left">
                                        <h5 className="text-[#4E4FEB] text-xs font-bold uppercase tracking-wide mb-1.5">India Headquarters</h5>
                                        <p className="text-slate-300 text-sm leading-relaxed">
                                            Corporate Annexe, 8th Floor, #802,<br />
                                            Sonawala Lane, Goregoan East,<br />
                                            Mumbai 400063
                                        </p>
                                    </div>

                                    <div className="text-center lg:text-left">
                                        <h5 className="text-[#4E4FEB] text-xs font-bold uppercase tracking-wide mb-1.5">Email</h5>
                                        <a href="mailto:info@strongpoint.digital" className="text-slate-300 text-sm hover:text-white transition-colors underline decoration-slate-600 underline-offset-4">
                                            info@strongpoint.digital
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-center justify-center lg:justify-start gap-4 border-t border-slate-700 mt-6 pt-5">
                                    <a href="https://www.linkedin.com/company/strong-point-digital/" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-[#4E4FEB] transition-transform hover:scale-110">
                                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes slideIn {
                    from { transform: translateX(400px); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes scaleIn {
                    from { transform: scale(0); }
                    to { transform: scale(1); }
                }
                @keyframes checkmark {
                    0% { stroke-dasharray: 0 50; stroke-dashoffset: 0; }
                    100% { stroke-dasharray: 50 50; stroke-dashoffset: 0; }
                }
                @keyframes progressBar {
                    from { width: 100%; }
                    to { width: 0%; }
                }
                .animate-slideIn { animation: slideIn 0.5s ease-out; }
                .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
                .animate-scaleIn { animation: scaleIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
                .animate-checkmark { animation: checkmark 0.6s ease-out 0.2s forwards; }
                .animate-progressBar { animation: progressBar 4s linear forwards; }
            `}</style>
        </section>
    );
};

export default ContactUsScreen;

