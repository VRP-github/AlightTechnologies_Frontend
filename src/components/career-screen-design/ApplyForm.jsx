import React, { useState } from 'react';
import { apiUrl } from '../../services/apiConfig';

const ApplyForm = ({ job, onBack }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [requiresSponsorship, setRequiresSponsorship] = useState(null);

  // FIXED: State initialization to hold text data (Controlled Inputs)
  const [experiences, setExperiences] = useState([{
    id: 1, company_name: '', job_title: '', start_date: '', end_date: '', is_current: false, location: '', description: ''
  }]);
  const [educations, setEducations] = useState([{
    id: 1, institution_name: '', degree: '', degree_type: '', field_of_study: '', start_date: '', end_date: '', is_current: false, gpa: '', location: ''
  }]);

  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [showCodeSentAlert, setShowCodeSentAlert] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [applicationId, setApplicationId] = useState(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    city: '',
    stateProvince: '',
    linkedinProfile: '',
    githubProfile: '',
    skills: '', // ADDED: Skills field
    workAuthorization: '',
    additionalQuestions: '',
    termsAccepted: false,
    resume: null,
    coverLetter: null,
    additionalDocs: []
  });

  // NEW: Validation state for skills
  const [skillsError, setSkillsError] = useState('');

  // CHANGED: Increased steps from 6 to 7
  const totalSteps = 7;

  // NEW: validate skills helper
  const validateSkills = () => {
    return formData.skills && formData.skills.trim().length > 0;
  };

  const nextStep = () => {
    // If we're on the Skills step, validate before advancing
    if (currentStep === 4) {
      if (!validateSkills()) {
        setSkillsError('Please list at least one skill');
        // focus the textarea for accessibility
        document.getElementById('skills')?.focus();
        return;
      }
    }

    if (currentStep < totalSteps) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // --- FIXED: Add & Update Functions for Arrays ---
  const addExperience = () => {
    setExperiences([...experiences, { id: Date.now(), company_name: '', job_title: '', start_date: '', end_date: '', is_current: false, location: '', description: '' }]);
  };

  const removeExperience = (id) => {
    if (experiences.length > 1) {
      setExperiences(experiences.filter(exp => exp.id !== id));
    }
  };

  const handleExperienceChange = (id, field, value) => {
    setExperiences(experiences.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
  };

  const addEducation = () => {
    setEducations([...educations, { id: Date.now(), institution_name: '', degree: '', degree_type: '', field_of_study: '', start_date: '', end_date: '', is_current: false, gpa: '', location: '' }]);
  };

  const removeEducation = (id) => {
    if (educations.length > 1) {
      setEducations(educations.filter(edu => edu.id !== id));
    }
  };

  const handleEducationChange = (id, field, value) => {
    setEducations(educations.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear skills error as user types
    if (name === 'skills' && value && value.trim().length > 0) {
      setSkillsError('');
    }
  };

  const handleSendCode = async () => {
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address');
      return;
    }

    setSendingCode(true);
    setErrorMessage('');

    try {
      const response = await fetch(apiUrl('/career/send-verification-code/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || `Server responded with ${response.status}`);
      }

      if (response.ok && data.success) {
        setCodeSent(true);
        setShowCodeSentAlert(true);
        setTimeout(() => setShowCodeSentAlert(false), 5000);
      } else {
        setErrorMessage(data.message || 'Failed to send verification code');
      }
    } catch (error) {
      console.error(error);
      setErrorMessage('Network error. Please try again.');
    } finally {
      setSendingCode(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setErrorMessage('Please enter the 6-digit verification code');
      return;
    }

    setVerifyingCode(true);
    setErrorMessage('');

    try {
      const response = await fetch(apiUrl('/career/verify-code/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          code: verificationCode
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || `Server responded with ${response.status}`);
      }

      if (response.ok && data.success) {
        setIsVerified(true);
        setShowCodeSentAlert(false);
        setErrorMessage('');
      } else {
        setErrorMessage(data.message || 'Invalid verification code');
      }
    } catch (error) {
      console.error(error);
      setErrorMessage('Network error. Please try again.');
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isVerified) {
      setErrorMessage('Please verify your email address before submitting');
      return;
    }

    if (!formData.termsAccepted) {
      setErrorMessage('Please accept the terms and conditions');
      return;
    }

    // NEW: Ensure skills are present before submitting
    if (!validateSkills()) {
      setSkillsError('Please list at least one skill');
      setCurrentStep(4);
      document.getElementById('skills')?.focus();
      return;
    }

    if (!formData.resume) {
      setErrorMessage('Please upload your resume');
      // CHANGED: Redirect to Step 5 (Documents) instead of 4
      setCurrentStep(5);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const formDataToSend = new FormData();

      formDataToSend.append('job_listing_id', job?.id || '0');
      formDataToSend.append('first_name', formData.firstName);
      formDataToSend.append('last_name', formData.lastName);
      formDataToSend.append('email', email);
      formDataToSend.append('phone_number', formData.phoneNumber);
      formDataToSend.append('city', formData.city || '');
      formDataToSend.append('state_province', formData.stateProvince || '');
      formDataToSend.append('linkedin_profile', formData.linkedinProfile || '');
      formDataToSend.append('github_profile', formData.githubProfile || '');

      // ADDED: Append skills to form data
      formDataToSend.append('skills', formData.skills || '');

      const sponsorshipValue = requiresSponsorship === true ? 'Yes' : (requiresSponsorship === false ? 'No' : '');
      formDataToSend.append('sponsorship_required', sponsorshipValue);

      formDataToSend.append('work_authorization', formData.workAuthorization || '');
      formDataToSend.append('additional_questions_response', formData.additionalQuestions || '');
      formDataToSend.append('terms_accepted', String(formData.termsAccepted));

      formDataToSend.append('work_experiences', JSON.stringify(
        experiences
          .filter(exp => exp.company_name?.trim() || exp.job_title?.trim())
          .map(exp => ({
            ...Object.fromEntries(Object.entries(exp).filter(([key]) => key !== 'id')),
            start_date: exp.start_date || null,
            end_date: exp.is_current ? null : (exp.end_date || null),
          }))
      ));
      formDataToSend.append('educations', JSON.stringify(
        educations
          .filter(edu => edu.institution_name?.trim() || edu.degree?.trim())
          .map(edu => ({
            ...Object.fromEntries(Object.entries(edu).filter(([key]) => key !== 'id')),
            start_date: edu.start_date || null,
            end_date: edu.is_current ? null : (edu.end_date || null),
          }))
      ));

      if (formData.resume) {
        formDataToSend.append('resume', formData.resume);
      }
      if (formData.coverLetter) {
        formDataToSend.append('cover_letter', formData.coverLetter);
      }
      if (formData.additionalDocs && formData.additionalDocs.length > 0) {
        formData.additionalDocs.forEach(file => {
          formDataToSend.append('additional_documents', file);
        });
      }

      const response = await fetch(apiUrl('/career/submit-application/'), {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || `Server responded with ${response.status}`);
      }

      if (response.ok && data.success) {
        setApplicationId(data.application_id);
        setShowSuccessModal(true);
      } else {
        setErrorMessage(data.message || 'Failed to submit application');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error) {
      console.error(error);
      setErrorMessage(error.message || 'Unable to submit your application. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    if (onBack) onBack();
  };

  return (
      <div className="min-h-screen bg-gray-900 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6 border border-gray-700">
            <button
                onClick={onBack}
                className="text-blue-400 hover:text-blue-300 text-sm mb-4 flex items-center transition-colors"
            >
              <span className="mr-2">←</span> Back to Job Details
            </button>
            <h1 className="text-3xl font-semibold text-white mb-2">
              Apply: {job?.title}
            </h1>
            <p className="text-gray-400">{job?.companyName || 'Strong Point Consulting'}</p>
          </div>

          {errorMessage && (
              <div className="bg-red-900 bg-opacity-30 border border-red-700 rounded-lg p-4 mb-6 animate-slideDown">
                <p className="text-sm text-red-300 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  {errorMessage}
                </p>
              </div>
          )}

          <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6 border border-gray-700">
            <div className="flex items-center justify-between gap-4 overflow-x-auto">
              {/* CHANGED: Map over 7 steps instead of 6 */}
              {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                  <div key={step} className="flex flex-col items-center min-w-[60px]">
                    <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                            currentStep >= step
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-700 text-gray-400'
                        }`}
                    >
                      {step}
                    </div>
                    <span className="text-xs mt-2 text-gray-400 text-center">
                      {step === 1 && 'My Info'}
                      {step === 2 && 'Experience'}
                      {step === 3 && 'Education'}
                      {step === 4 && 'Skills'}  {/* ADDED */}
                      {step === 5 && 'Documents'}
                      {step === 6 && 'Questions'}
                      {step === 7 && 'Review'}
                </span>
                  </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg shadow-lg p-8 border border-gray-700">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {currentStep === 1 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-white mb-6">
                      My Information
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          First Name <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            name="firstName"
                            required
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Last Name <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            name="lastName"
                            required
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Email Address <span className="text-red-400">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isVerified}
                            className="flex-1 bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50"
                            placeholder="your.email@example.com"
                        />
                        {!isVerified && (
                            <button
                                type="button"
                                onClick={handleSendCode}
                                disabled={sendingCode || !email}
                                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                            >
                              {sendingCode ? 'Sending...' : codeSent ? 'Resend Code' : 'Send Code'}
                            </button>
                        )}
                        {isVerified && (
                            <div className="flex items-center px-4 py-2.5 bg-green-900 bg-opacity-30 border border-green-600 rounded">
                              <svg className="w-5 h-5 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                              </svg>
                              <span className="text-sm text-green-400 font-medium">Verified</span>
                            </div>
                        )}
                      </div>
                      {!isVerified && (
                          <p className="text-xs text-gray-500 mt-1">
                            We'll send a verification code to confirm your email address
                          </p>
                      )}
                    </div>

                    {showCodeSentAlert && !isVerified && (
                        <div className="animate-slideDown">
                          <div className="rounded-md bg-[#C4F9E2] p-4 border border-[#00B078]">
                            <p className="flex items-center text-sm font-medium text-[#004434]">
                              Verification code sent to {email}! Please check your inbox.
                            </p>
                          </div>
                        </div>
                    )}

                    {codeSent && !isVerified && (
                        <div className="bg-blue-900 bg-opacity-20 border border-blue-700 rounded-lg p-4 animate-slideDown">
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Verification Code <span className="text-red-400">*</span>
                          </label>
                          <div className="flex gap-2">
                            <input
                                type="text"
                                required
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                maxLength="6"
                                className="flex-1 bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-mono text-lg tracking-widest"
                                placeholder="000000"
                            />
                            <button
                                type="button"
                                onClick={handleVerifyCode}
                                disabled={verifyingCode || verificationCode.length !== 6}
                                className="px-6 py-2.5 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {verifyingCode ? 'Verifying...' : 'Verify'}
                            </button>
                          </div>
                        </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Phone Number <span className="text-red-400">*</span>
                      </label>
                      <input
                          type="tel"
                          name="phoneNumber"
                          required
                          value={formData.phoneNumber}
                          onChange={handleInputChange}
                          className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          City
                        </label>
                        <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          State/Province
                        </label>
                        <input
                            type="text"
                            name="stateProvince"
                            value={formData.stateProvince}
                            onChange={handleInputChange}
                            placeholder="TX"
                            className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        LinkedIn Profile
                      </label>
                      <input
                          type="url"
                          name="linkedinProfile"
                          value={formData.linkedinProfile}
                          onChange={handleInputChange}
                          placeholder="https://linkedin.com/in/yourprofile"
                          className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        GitHub Profile
                      </label>
                      <input
                          type="url"
                          name="githubProfile"
                          value={formData.githubProfile}
                          onChange={handleInputChange}
                          placeholder="https://github.com/yourusername"
                          className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
              )}

              {currentStep === 2 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-white mb-6">
                      Work Experience
                    </h2>

                    {experiences.map((exp, index) => (
                        <div key={exp.id} id={`experience-${exp.id}`} className="border border-gray-700 rounded-lg p-6 bg-gray-750 space-y-4">
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-white">Experience {index + 1}</h3>
                            {experiences.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeExperience(exp.id)}
                                    className="text-red-400 hover:text-red-300 text-sm transition-colors"
                                >
                                  Remove
                                </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Company Name</label>
                            <input
                                type="text"
                                value={exp.company_name}
                                onChange={(e) => handleExperienceChange(exp.id, 'company_name', e.target.value)}
                                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Job Title</label>
                            <input
                                type="text"
                                value={exp.job_title}
                                onChange={(e) => handleExperienceChange(exp.id, 'job_title', e.target.value)}
                                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
                              <input
                                  type="date"
                                  value={exp.start_date}
                                  onChange={(e) => handleExperienceChange(exp.id, 'start_date', e.target.value)}
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
                              <input
                                  type="date"
                                  value={exp.end_date}
                                  onChange={(e) => handleExperienceChange(exp.id, 'end_date', e.target.value)}
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="flex items-center cursor-pointer">
                              <input
                                  type="checkbox"
                                  checked={exp.is_current}
                                  onChange={(e) => handleExperienceChange(exp.id, 'is_current', e.target.checked)}
                                  className="mr-2"
                              />
                              <span className="text-sm text-gray-300">I currently work here</span>
                            </label>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
                            <input
                                type="text"
                                value={exp.location}
                                onChange={(e) => handleExperienceChange(exp.id, 'location', e.target.value)}
                                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                            <textarea
                                value={exp.description}
                                onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                                rows="4"
                                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                          </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addExperience}
                        className="w-full border-2 border-dashed border-gray-600 rounded-lg py-3 text-gray-400 hover:text-white hover:border-blue-500 transition-colors"
                    >
                      + Add Another Experience
                    </button>
                  </div>
              )}

              {currentStep === 3 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-white mb-6">
                      Education
                    </h2>

                    {educations.map((edu, index) => (
                        <div key={edu.id} id={`education-${edu.id}`} className="border border-gray-700 rounded-lg p-6 bg-gray-750 space-y-4">
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-white">Education {index + 1}</h3>
                            {educations.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeEducation(edu.id)}
                                    className="text-red-400 hover:text-red-300 text-sm transition-colors"
                                >
                                  Remove
                                </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Institution Name</label>
                            <input
                                type="text"
                                value={edu.institution_name}
                                onChange={(e) => handleEducationChange(edu.id, 'institution_name', e.target.value)}
                                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Degree</label>
                              <input
                                  type="text"
                                  value={edu.degree}
                                  onChange={(e) => handleEducationChange(edu.id, 'degree', e.target.value)}
                                  placeholder="e.g., Bachelor of Science"
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Degree Type</label>
                              <select
                                  value={edu.degree_type}
                                  onChange={(e) => handleEducationChange(edu.id, 'degree_type', e.target.value)}
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              >
                                <option value="">Select...</option>
                                <option value="Associate">Associate</option>
                                <option value="Bachelor">Bachelor</option>
                                <option value="Master">Master</option>
                                <option value="Doctorate">Doctorate</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Field of Study</label>
                            <input
                                type="text"
                                value={edu.field_of_study}
                                onChange={(e) => handleEducationChange(edu.id, 'field_of_study', e.target.value)}
                                placeholder="e.g., Computer Science"
                                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
                              <input
                                  type="date"
                                  value={edu.start_date}
                                  onChange={(e) => handleEducationChange(edu.id, 'start_date', e.target.value)}
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
                              <input
                                  type="date"
                                  value={edu.end_date}
                                  onChange={(e) => handleEducationChange(edu.id, 'end_date', e.target.value)}
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="flex items-center cursor-pointer">
                              <input
                                  type="checkbox"
                                  checked={edu.is_current}
                                  onChange={(e) => handleEducationChange(edu.id, 'is_current', e.target.checked)}
                                  className="mr-2"
                              />
                              <span className="text-sm text-gray-300">I currently study here</span>
                            </label>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">GPA</label>
                              <input
                                  type="text"
                                  value={edu.gpa}
                                  onChange={(e) => handleEducationChange(edu.id, 'gpa', e.target.value)}
                                  placeholder="e.g., 3.5"
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
                              <input
                                  type="text"
                                  value={edu.location}
                                  onChange={(e) => handleEducationChange(edu.id, 'location', e.target.value)}
                                  className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                          </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addEducation}
                        className="w-full border-2 border-dashed border-gray-600 rounded-lg py-3 text-gray-400 hover:text-white hover:border-blue-500 transition-colors"
                    >
                      + Add Another Education
                    </button>
                  </div>
              )}

              {/* ADDED: Step 4 - Skills */}
              {currentStep === 4 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-white mb-6">
                      Skills
                    </h2>
                    <div className="bg-gray-750 p-6 rounded-lg border border-gray-700">
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        List your skills (separated by commas) <span className="text-red-400">*</span>
                      </label>
                      <textarea
                          id="skills"
                          name="skills"
                          required
                          aria-describedby="skills-error"
                          aria-invalid={!!skillsError}
                          value={formData.skills}
                          onChange={handleInputChange}
                          rows="6"
                          placeholder="e.g., React, Node.js, Python, Project Management, SEO, Public Speaking..."
                          className={`w-full bg-gray-700 ${skillsError ? 'border-red-500' : 'border-gray-600'} rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 ${skillsError ? 'focus:ring-red-500' : 'focus:ring-blue-500'} focus:border-transparent transition-all`}
                      />
                      {skillsError && (
                        <p id="skills-error" role="alert" className="text-xs text-red-400 mt-2">{skillsError}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Tip: Listing relevant skills helps us match you with the right opportunities.
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        Copy the skills from your resume and paste them here for better visibility to recruiters.
                      </p>
                    </div>
                  </div>
              )}

              {currentStep === 5 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-white mb-6">
                      Resume & Documents
                    </h2>
                    <p className="text-gray-400 mb-4">Upload your resume and any supporting documents</p>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Resume <span className="text-red-400">*</span>
                      </label>
                      <div
                          onClick={() => document.getElementById('resume-upload').click()}
                          className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer bg-gray-750"
                      >
                        <input
                            type="file"
                            id="resume-upload"
                            name="resume"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setFormData(prev => ({ ...prev, resume: file }));
                              }
                            }}
                        />
                        <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        {formData.resume ? (
                            <div>
                              <p className="text-green-400 font-medium mb-2">✓ File Selected</p>
                              <p className="text-gray-300 mb-2">{formData.resume.name}</p>
                              <p className="text-sm text-gray-500">
                                {(formData.resume.size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                        ) : (
                            <div>
                              <p className="text-gray-300 mb-2">Click to upload or drag and drop</p>
                              <p className="text-sm text-gray-500">PDF, DOC, DOCX (max 5MB)</p>
                            </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Cover Letter (Optional)
                      </label>
                      <div
                          onClick={() => document.getElementById('cover-letter-upload').click()}
                          className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer bg-gray-750"
                      >
                        <input
                            type="file"
                            id="cover-letter-upload"
                            name="coverLetter"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setFormData(prev => ({ ...prev, coverLetter: file }));
                              }
                            }}
                        />
                        <svg className="mx-auto h-10 w-10 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        {formData.coverLetter ? (
                            <div>
                              <p className="text-green-400 font-medium mb-1">✓ File Selected</p>
                              <p className="text-gray-300 text-sm">{formData.coverLetter.name}</p>
                            </div>
                        ) : (
                            <p className="text-gray-300 text-sm">Click to upload cover letter</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Additional Documents (Optional)
                      </label>
                      <div
                          onClick={() => document.getElementById('additional-docs-upload').click()}
                          className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer bg-gray-750"
                      >
                        <input
                            type="file"
                            id="additional-docs-upload"
                            name="additionalDocs"
                            accept=".pdf,.doc,.docx"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);
                              if (files.length > 0) {
                                setFormData(prev => ({ ...prev, additionalDocs: files }));
                              }
                            }}
                        />
                        <svg className="mx-auto h-10 w-10 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        {formData.additionalDocs && formData.additionalDocs.length > 0 ? (
                            <div>
                              <p className="text-green-400 font-medium mb-1">
                                ✓ {formData.additionalDocs.length} File(s) Selected
                              </p>
                              <div className="text-gray-300 text-sm space-y-1">
                                {formData.additionalDocs.map((file, index) => (
                                    <p key={index}>{file.name}</p>
                                ))}
                              </div>
                            </div>
                        ) : (
                            <p className="text-gray-300 text-sm">Click to upload additional documents</p>
                        )}
                      </div>
                    </div>
                  </div>
              )}

              {/* CHANGED: Questions moved to Step 6 */}
              {currentStep === 6 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-white mb-6">
                      Application Questions
                    </h2>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Work Authorization
                      </label>
                      <select
                          name="workAuthorization"
                          value={formData.workAuthorization}
                          onChange={handleInputChange}
                          className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      >
                        <option value="">Select...</option>
                        <option value="US Citizen">US Citizen</option>
                        <option value="Green Card">Green Card</option>
                        <option value="H1B">H1B Visa</option>
                        <option value="OPT">OPT</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        Do you require visa sponsorship?
                      </label>
                      <div className="space-y-2">
                        <label className="flex items-center cursor-pointer">
                          <input
                              type="radio"
                              name="sponsorship"
                              value="yes"
                              checked={requiresSponsorship === true}
                              onChange={() => setRequiresSponsorship(true)}
                              className="mr-2"
                          />
                          <span className="text-gray-300">Yes</span>
                        </label>
                        <label className="flex items-center cursor-pointer">
                          <input
                              type="radio"
                              name="sponsorship"
                              value="no"
                              checked={requiresSponsorship === false}
                              onChange={() => setRequiresSponsorship(false)}
                              className="mr-2"
                          />
                          <span className="text-gray-300">No</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Additional Information (Optional)
                      </label>
                      <textarea
                          name="additionalQuestions"
                          value={formData.additionalQuestions}
                          onChange={handleInputChange}
                          rows="6"
                          placeholder="Tell us anything else you'd like us to know..."
                          className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
              )}

              {/* CHANGED: Review moved to Step 7 */}
              {currentStep === 7 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-white mb-6">
                      Review Your Application
                    </h2>

                    <div className="bg-blue-900 bg-opacity-30 border border-blue-700 rounded-lg p-4 mb-6">
                      <p className="text-sm text-blue-300">
                        Please review your application before submitting. You can go back to edit any section.
                      </p>
                    </div>

                    <div className="border border-gray-700 rounded-lg p-6 space-y-4 bg-gray-750">
                      <div>
                        <h3 className="font-semibold text-white mb-2">Personal Information</h3>
                        <p className="text-sm text-gray-400">
                          {formData.firstName} {formData.lastName}<br/>
                          {email} {isVerified && <span className="text-green-400">(✓ Verified)</span>}<br/>
                          {formData.phoneNumber}
                        </p>
                        <button
                            type="button"
                            onClick={() => setCurrentStep(1)}
                            className="text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="border-t border-gray-700 pt-4">
                        <h3 className="font-semibold text-white mb-2">Work Experience</h3>
                        {/* Use direct state length */}
                        <p className="text-sm text-gray-400">{experiences.length} experience(s) added</p>
                        <button
                            type="button"
                            onClick={() => setCurrentStep(2)}
                            className="text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="border-t border-gray-700 pt-4">
                        <h3 className="font-semibold text-white mb-2">Education</h3>
                        {/* Use direct state length */}
                        <p className="text-sm text-gray-400">{educations.length} education entry(ies) added</p>
                        <button
                            type="button"
                            onClick={() => setCurrentStep(3)}
                            className="text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors"
                        >
                          Edit
                        </button>
                      </div>

                      {/* ADDED: Review section for Skills */}
                      <div className="border-t border-gray-700 pt-4">
                        <h3 className="font-semibold text-white mb-2">Skills</h3>
                        <p className="text-sm text-gray-400">
                          {formData.skills ? formData.skills : 'No skills listed'}
                        </p>
                        <button
                            type="button"
                            onClick={() => setCurrentStep(4)}
                            className="text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="border-t border-gray-700 pt-4">
                        <h3 className="font-semibold text-white mb-2">Resume & Documents</h3>
                        <p className="text-sm text-gray-400">Resume, cover letter, and additional documents</p>
                        <button
                            type="button"
                            // CHANGED: Redirect to Step 5
                            onClick={() => setCurrentStep(5)}
                            className="text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="border-t border-gray-700 pt-4">
                        <h3 className="font-semibold text-white mb-2">Application Questions</h3>
                        <p className="text-sm text-gray-400">
                          Work authorization: {formData.workAuthorization || 'Not specified'}<br/>
                          Visa sponsorship: {requiresSponsorship === null ? 'Not specified' : requiresSponsorship ? 'Yes' : 'No'}
                        </p>
                        <button
                            type="button"
                            // CHANGED: Redirect to Step 6
                            onClick={() => setCurrentStep(6)}
                            className="text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors"
                        >
                          Edit
                        </button>
                      </div>
                    </div>

                    {!isVerified && (
                        <div className="bg-red-900 bg-opacity-30 border border-red-700 rounded-lg p-4">
                          <p className="text-sm text-red-300 flex items-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Please verify your email address before submitting your application
                          </p>
                        </div>
                    )}

                    <div className="mt-6">
                      <label className="flex items-start cursor-pointer group">
                        <input
                            type="checkbox"
                            name="termsAccepted"
                            checked={formData.termsAccepted}
                            onChange={handleInputChange}
                            className="mt-1 mr-3 text-blue-600 focus:ring-blue-500 focus:ring-2"
                            required
                        />
                        <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                      I certify that the information provided in this application is true and complete. I understand that false information may be grounds for not hiring me or for immediate termination of employment at any point in the future if I am hired.
                    </span>
                      </label>
                    </div>
                  </div>
              )}

              <div className="flex justify-between pt-6 border-t border-gray-700 mt-8">
                <button
                    type="button"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    className={`px-6 py-2.5 rounded font-medium transition-all ${
                        currentStep === 1
                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            : 'bg-gray-700 border border-gray-600 text-gray-300 hover:bg-gray-600 hover:text-white'
                    }`}
                >
                  Previous
                </button>

                {currentStep < totalSteps ? (
                    <button
                        type="button"
                        onClick={nextStep}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium transition-colors shadow-lg"
                    >
                      Save and Continue
                    </button>
                ) : (
                    <button
                        type="submit"
                        disabled={!isVerified || submitting}
                        className="px-8 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                )}
              </div>
            </form>
          </div>

          <div className="text-center mt-8 text-sm text-gray-500">
            <p>Questions? Contact us at <a href="mailto:hr@strongpoint.digital">hr@strongpoint.digital</a></p>
          </div>
        </div>

        {showSuccessModal && (
            <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 animate-fadeIn">
              <div className="bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-8 border border-gray-700 animate-slideUp">
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center animate-scaleIn" style={{ backgroundColor: '#4E4FEB' }}>
                      <svg
                          className="w-12 h-12 text-white animate-checkmark"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                      >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="3"
                            d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <div className="absolute inset-0 w-20 h-20 border-4 rounded-full animate-ping opacity-75" style={{ borderColor: '#6B6CFF' }}></div>
                  </div>
                </div>

                <h2 className="text-3xl font-bold text-white text-center mb-4">
                  Application Submitted!
                </h2>
                <p className="text-gray-300 text-center mb-6">
                  Thank you for your interest in the {job?.title} position. We've received your application and will review it shortly.
                </p>
                {applicationId && (
                    <p className="text-sm text-gray-400 text-center mb-4">
                      Application ID: <span className="font-mono text-blue-400">{applicationId}</span>
                    </p>
                )}
                <p className="text-sm text-gray-400 text-center mb-8">
                  You'll receive a confirmation email at {email}. We'll be in touch if your qualifications match our needs.
                </p>

                <div className="space-y-3">
                  <button
                      onClick={closeSuccessModal}
                      className="w-full text-white font-semibold py-3 rounded-lg transition-colors shadow-lg"
                      style={{ backgroundColor: '#4E4FEB' }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#3D3ED8'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#4E4FEB'}
                  >
                    Back to Jobs
                  </button>
                  <button
                      onClick={() => setShowSuccessModal(false)}
                      className="w-full bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold py-3 rounded-lg transition-colors border border-gray-600"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
        )}

        <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        @keyframes slideDown {
          from { transform: translateY(-10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        @keyframes scaleIn {
          from { transform: scale(0); }
          to { transform: scale(1); }
        }

        @keyframes checkmark {
          0% { stroke-dasharray: 0, 100; }
          100% { stroke-dasharray: 100, 0; }
        }

        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-slideUp { animation: slideUp 0.4s ease-out; }
        .animate-slideDown { animation: slideDown 0.4s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .animate-checkmark {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          animation: checkmark 0.6s ease-in-out 0.3s forwards;
        }
      `}</style>
      </div>
  );
};

export default ApplyForm;
