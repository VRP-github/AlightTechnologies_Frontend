import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Login from '../../assets/mobile-login.png';
import Signup from '../../assets/signup.png';
import logoImage from '../../assets/logo.png';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, register, forgotPassword } = useAuth();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Password strength state
  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
    score: 0,
  });
  
  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Password strength checker
  const checkPasswordStrength = (password) => {
    const strength = {
      hasMinLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      score: 0,
    };

    // Calculate score
    if (strength.hasMinLength) strength.score += 20;
    if (strength.hasUpperCase) strength.score += 20;
    if (strength.hasLowerCase) strength.score += 20;
    if (strength.hasNumber) strength.score += 20;
    if (strength.hasSpecialChar) strength.score += 20;

    return strength;
  };

  const getPasswordStrengthColor = (score) => {
    if (score < 40) return 'bg-red-500';
    if (score < 60) return 'bg-orange-500';
    if (score < 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = (score) => {
    if (score < 40) return 'Weak';
    if (score < 60) return 'Fair';
    if (score < 80) return 'Good';
    return 'Strong';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Check password strength for signup
    if (name === 'password' && isSignUp) {
      setPasswordStrength(checkPasswordStrength(value));
    }
    
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    const result = await login(formData.email, formData.password);
    
    setLoading(false);
    
    if (result.success) {
      navigate('/qr-code');
    } else {
      setErrorMessage(result.error);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords don't match");
      setLoading(false);
      return;
    }

    if (passwordStrength.score < 60) {
      setErrorMessage("Password is too weak. Please meet all the requirements.");
      setLoading(false);
      return;
    }

    // Split full name into first and last name
    const nameParts = formData.fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const userData = {
      username: (formData.username || formData.email.split('@')[0]).trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      confirm_password: formData.confirmPassword,
      first_name: firstName,
      last_name: lastName,
    };

    const result = await register(userData);
    
    setLoading(false);
    
    if (result.success) {
      setSignupSuccess(true);
      setSuccessMessage('Account created successfully! Please log in with your credentials.');
      
      setFormData({
        fullName: '',
        username: '',
        email: formData.email,
        password: '',
        confirmPassword: '',
      });
      
      setPasswordStrength({
        hasMinLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
        score: 0,
      });
      
      setTimeout(() => {
        setIsSignUp(false);
        setSignupSuccess(false);
      }, 2000);
    } else {
      setErrorMessage(result.error);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    const result = await forgotPassword(formData.email);
    
    setLoading(false);
    
    if (result.success) {
      setResetEmailSent(true);
    } else {
      setErrorMessage(result.error);
    }
  };

  const handleBackToLogin = () => {
    setIsForgotPassword(false);
    setResetEmailSent(false);
    setErrorMessage('');
    setSuccessMessage('');
    setShowPassword(false);
    setFormData({
      fullName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
  };

  const toggleAuthMode = () => {
    setIsSignUp(!isSignUp);
    setErrorMessage('');
    setSuccessMessage('');
    setSignupSuccess(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setPasswordStrength({
      hasMinLength: false,
      hasUpperCase: false,
      hasLowerCase: false,
      hasNumber: false,
      hasSpecialChar: false,
      score: 0,
    });
    setFormData({
      fullName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 mt-20 flex justify-center">
      <div className="max-w-screen-xl m-0 sm:m-10 bg-gray-800 shadow-2xl sm:rounded-lg flex justify-center flex-1">
        <div className="lg:w-1/2 xl:w-5/12 p-6 sm:p-12">
          <div className="flex justify-center items-center mb-2">
            <img 
              src={logoImage}
              alt="Logo"
              className="h-28 w-auto object-contain drop-shadow-2xl rounded"
            />
          </div>
          <div className="mt-12 flex flex-col items-center">
            <h1 className="text-2xl xl:text-3xl font-extrabold text-white">
              {isForgotPassword ? 'Reset Password' : isSignUp ? 'Sign up' : 'Log in'}
            </h1>

            {/* Success Message */}
            {successMessage && (
              <div className="w-full max-w-xs mt-4 p-3 bg-green-600/20 border border-green-500 rounded-lg text-sm text-green-400">
                {successMessage}
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="w-full max-w-xs mt-4 p-3 bg-red-600/20 border border-red-500 rounded-lg text-sm text-red-400">
                {errorMessage}
              </div>
            )}

            {/* Forgot Password View */}
            {isForgotPassword ? (
              <div className="w-full flex-1 mt-8">
                {!resetEmailSent ? (
                  <div className="mx-auto max-w-xs">
                    <p className="text-sm text-gray-400 text-center mb-6">
                      Enter your email address and we'll send you a link to reset your password.
                    </p>
                    <form onSubmit={handleForgotPasswordSubmit}>
                      <input
                        className="w-full px-8 py-4 rounded-lg font-medium bg-gray-700 border border-gray-600 placeholder-gray-400 text-gray-100 text-sm focus:outline-none focus:border-indigo-500 focus:bg-gray-600"
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={loading}
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-5 tracking-wide font-semibold bg-indigo-600 text-gray-100 w-full py-4 rounded-lg hover:bg-indigo-500 transition-all duration-300 ease-in-out flex items-center justify-center focus:shadow-outline focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
                        {loading ? (
                          <span>Sending...</span>
                        ) : (
                          <>
                            <svg className="w-6 h-6 -ml-2" fill="none" stroke="currentColor" strokeWidth="2"
                              strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="ml-3">Send Reset Link</span>
                          </>
                        )}
                      </button>
                    </form>
                    <p className="mt-6 text-xs text-gray-400 text-center">
                      Remember your password?{' '}
                      <a 
                        href="#" 
                        onClick={(e) => {
                          e.preventDefault();
                          handleBackToLogin();
                        }}
                        className="text-indigo-400 hover:text-indigo-300 font-semibold">
                        Back to login
                      </a>
                    </p>
                  </div>
                ) : (
                  <div className="mx-auto max-w-xs text-center">
                    <div className="mb-6">
                      <svg className="w-16 h-16 mx-auto text-green-500" fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </div>
                    <h2 className="text-xl font-bold text-white mb-3">Check your email</h2>
                    <p className="text-sm text-gray-400 mb-6">
                      We've sent a password reset link to your email address. Please check your inbox and follow the instructions.
                    </p>
                    <button
                      onClick={handleBackToLogin}
                      className="tracking-wide font-semibold bg-gray-700 text-gray-100 w-full py-4 rounded-lg hover:bg-gray-600 transition-all duration-300 ease-in-out focus:shadow-outline focus:outline-none">
                      Back to login
                    </button>
                  </div>
                )}
              </div>
            ) : signupSuccess ? (
              /* Signup Success View */
              <div className="w-full flex-1 mt-8">
                <div className="mx-auto max-w-xs text-center">
                  <div className="mb-6">
                    <svg className="w-16 h-16 mx-auto text-green-500" fill="none" stroke="currentColor" strokeWidth="2"
                      strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white mb-3">Account Created!</h2>
                  <p className="text-sm text-gray-400 mb-6">
                    Your account has been successfully created. Redirecting to login...
                  </p>
                </div>
              </div>
            ) : (
              /* Login/Signup View */
              <div className="w-full flex-1 mt-8">
                <form 
                  onSubmit={isSignUp ? handleSignUp : handleLogin}
                  className="mx-auto max-w-xs"
                >
                  {isSignUp && (
                    <>
                      <input
                        className="w-full px-8 py-4 rounded-lg font-medium bg-gray-700 border border-gray-600 placeholder-gray-400 text-gray-100 text-sm focus:outline-none focus:border-indigo-500 focus:bg-gray-600 mb-5"
                        type="text"
                        name="fullName"
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                        disabled={loading}
                      />
                      <input
                        className="w-full px-8 py-4 rounded-lg font-medium bg-gray-700 border border-gray-600 placeholder-gray-400 text-gray-100 text-sm focus:outline-none focus:border-indigo-500 focus:bg-gray-600 mb-5"
                        type="text"
                        name="username"
                        placeholder="Username (optional)"
                        value={formData.username}
                        onChange={handleInputChange}
                        disabled={loading}
                      />
                    </>
                  )}
                  <input
                    className="w-full px-8 py-4 rounded-lg font-medium bg-gray-700 border border-gray-600 placeholder-gray-400 text-gray-100 text-sm focus:outline-none focus:border-indigo-500 focus:bg-gray-600"
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                  />
                  
                  {/* Password Field with Eye Icon */}
                  <div className="relative mt-5">
                    <input
                      className="w-full px-8 py-4 rounded-lg font-medium bg-gray-700 border border-gray-600 placeholder-gray-400 text-gray-100 text-sm focus:outline-none focus:border-indigo-500 focus:bg-gray-600 pr-12"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 focus:outline-none p-1"
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Password Strength Indicator for Signup */}
                  {isSignUp && formData.password && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-400">Password Strength:</span>
                        <span className={`text-xs font-semibold ${
                          passwordStrength.score < 40 ? 'text-red-400' :
                          passwordStrength.score < 60 ? 'text-orange-400' :
                          passwordStrength.score < 80 ? 'text-yellow-400' :
                          'text-green-400'
                        }`}>
                          {getPasswordStrengthText(passwordStrength.score)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-600 rounded-full h-2 mb-3">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor(passwordStrength.score)}`}
                          style={{ width: `${passwordStrength.score}%` }}
                        />
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className={`flex items-center ${passwordStrength.hasMinLength ? 'text-green-400' : 'text-gray-400'}`}>
                          <span className="mr-2">{passwordStrength.hasMinLength ? '✓' : '○'}</span>
                          At least 8 characters
                        </div>
                        <div className={`flex items-center ${passwordStrength.hasUpperCase ? 'text-green-400' : 'text-gray-400'}`}>
                          <span className="mr-2">{passwordStrength.hasUpperCase ? '✓' : '○'}</span>
                          One uppercase letter
                        </div>
                        <div className={`flex items-center ${passwordStrength.hasLowerCase ? 'text-green-400' : 'text-gray-400'}`}>
                          <span className="mr-2">{passwordStrength.hasLowerCase ? '✓' : '○'}</span>
                          One lowercase letter
                        </div>
                        <div className={`flex items-center ${passwordStrength.hasNumber ? 'text-green-400' : 'text-gray-400'}`}>
                          <span className="mr-2">{passwordStrength.hasNumber ? '✓' : '○'}</span>
                          One number
                        </div>
                        <div className={`flex items-center ${passwordStrength.hasSpecialChar ? 'text-green-400' : 'text-gray-400'}`}>
                          <span className="mr-2">{passwordStrength.hasSpecialChar ? '✓' : '○'}</span>
                          One special character (!@#$%^&*)
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Confirm Password Field with Eye Icon */}
                  {isSignUp && (
                    <div className="relative mt-5">
                      <input
                        className="w-full px-8 py-4 rounded-lg font-medium bg-gray-700 border border-gray-600 placeholder-gray-400 text-gray-100 text-sm focus:outline-none focus:border-indigo-500 focus:bg-gray-600 pr-12"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Confirm Password"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        required
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 focus:outline-none p-1"
                      >
                        {showConfirmPassword ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  )}

                  {!isSignUp && (
                    <a 
                      href="#" 
                      onClick={(e) => {
                        e.preventDefault();
                        setIsForgotPassword(true);
                      }}
                      className="text-xs text-indigo-400 hover:text-indigo-300 mt-2 inline-block">
                      Forgot your password?
                    </a>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-5 tracking-wide font-semibold bg-indigo-600 text-gray-100 w-full py-4 rounded-lg hover:bg-indigo-500 transition-all duration-300 ease-in-out flex items-center justify-center focus:shadow-outline focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? (
                      <span>{isSignUp ? 'Signing up...' : 'Logging in...'}</span>
                    ) : (
                      <>
                        <svg className="w-6 h-6 -ml-2" fill="none" stroke="currentColor" strokeWidth="2"
                          strokeLinecap="round" strokeLinejoin="round">
                          {isSignUp ? (
                            <>
                              <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                              <circle cx="8.5" cy="7" r="4" />
                              <path d="M20 8v6M23 11h-6" />
                            </>
                          ) : (
                            <>
                              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M13.8 12H3" />
                            </>
                          )}
                        </svg>
                        <span className="ml-3">
                          {isSignUp ? 'Sign Up' : 'Log In'}
                        </span>
                      </>
                    )}
                  </button>
                  <p className="mt-6 text-xs text-gray-400 text-center">
                    {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <a 
                      href="#" 
                      onClick={(e) => {
                        e.preventDefault();
                        toggleAuthMode();
                      }}
                      className="text-indigo-400 hover:text-indigo-300 font-semibold">
                      {isSignUp ? 'Log in' : 'Sign up'}
                    </a>
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 text-center hidden lg:flex items-center justify-center relative overflow-hidden bg-[#0a0a0a]">
          <div
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: `
                radial-gradient(ellipse at 20% 30%, rgba(56, 189, 248, 0.4) 0%, transparent 60%),
                radial-gradient(ellipse at 80% 70%, rgba(139, 92, 246, 0.3) 0%, transparent 70%),
                radial-gradient(ellipse at 60% 20%, rgba(236, 72, 153, 0.25) 0%, transparent 50%),
                radial-gradient(ellipse at 40% 80%, rgba(34, 197, 94, 0.2) 0%, transparent 65%)
              `,
            }}
          />
          <img 
            src={isSignUp ? Signup : Login}
            alt={isSignUp ? "Signup" : "Login"}
            className="m-12 xl:m-16 w-full max-w-md z-10 relative"
          />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
