import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useJobContext } from '../context/JobContext';
import { INDIA_STATES, getDistrictsForState } from '../data/indiaStatesDistricts';
import { BrandLogo } from './BrandLogo';
import { CaptchaField } from './CaptchaField';
import heroYouthImg from '../assets/images/hero_rural_youth_1795893647396.jpg';
import {
  sanitizeMobileInput,
  validateMobileNumber,
  validateEmail,
  validatePassword,
  validateResumeFile,
  formatFileSize,
} from '../utils/validation';
import {
  LogIn,
  UserPlus,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Upload,
  Trash2,
  AlertCircle,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';

interface SignupErrors {
  name?: string;
  phone?: string;
  email?: string;
  password?: string;
  state?: string;
  district?: string;
  resume?: string;
}

export const AuthPage: React.FC = () => {
  const { jobs, authMode, setAuthMode, loginUser, signupUser, setActiveView } = useJobContext();

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Sign up fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [education, setEducation] = useState('B.Tech Computer Science / IT');
  const [targetRole] = useState('Junior Web Developer');
  const [resumeFileName, setResumeFileName] = useState<string>('');
  const [resumeFileSize, setResumeFileSize] = useState<string>('');
  const [errors, setErrors] = useState<SignupErrors>({});
  const [serverError, setServerError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // CAPTCHA state shared across Sign In and Sign Up
  const [captchaId, setCaptchaId] = useState('');
  const [captchaImageUrl, setCaptchaImageUrl] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const availableDistricts = stateName ? getDistrictsForState(stateName) : [];

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    setCaptchaError('');
    try {
      const res = await fetch('/api/captcha', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.captchaId && data.imageUrl) {
        setCaptchaId(data.captchaId);
        setCaptchaImageUrl(data.imageUrl);
        setCaptchaAnswer('');
      }
    } catch {
      setCaptchaError('Unable to load CAPTCHA. Click refresh.');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    setErrors({});
    setServerError('');
    void loadCaptcha();
  }, [authMode, loadCaptcha]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    setCaptchaError('');

    if (!loginIdentifier.trim()) {
      setServerError('Please enter your registered email ID or 10-digit mobile number.');
      return;
    }
    if (!loginPassword) {
      setServerError('Please enter your password.');
      return;
    }
    if (!captchaAnswer.trim()) {
      setCaptchaError('Please enter the 5-character CAPTCHA code.');
      return;
    }

    setIsSubmitting(true);
    const result = await loginUser(loginIdentifier.trim(), loginPassword, {
      captchaId,
      captchaAnswer: captchaAnswer.trim(),
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setServerError(result.error || 'Sign in failed. Check your credentials.');
      void loadCaptcha();
      return;
    }

    setLoginPassword('');
    setCaptchaAnswer('');
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeMobileInput(e.target.value);
    setPhone(cleaned);
    if (errors.phone) {
      const check = validateMobileNumber(cleaned);
      setErrors((prev) => ({ ...prev, phone: check.valid ? undefined : prev.phone }));
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSignupEmail(val);
    if (errors.email) {
      const check = validateEmail(val);
      setErrors((prev) => ({ ...prev, email: check.valid ? undefined : check.error }));
    }
  };

  const handleSignupPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSignupPassword(val);
    if (errors.password) {
      const check = validatePassword(val);
      setErrors((prev) => ({ ...prev, password: check.valid ? undefined : check.error }));
    }
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextState = e.target.value;
    setStateName(nextState);
    setDistrict('');
    setErrors((prev) => ({
      ...prev,
      state: nextState ? undefined : prev.state,
      district: undefined,
    }));
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextDistrict = e.target.value;
    setDistrict(nextDistrict);
    if (errors.district && nextDistrict) {
      setErrors((prev) => ({ ...prev, district: undefined }));
    }
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateResumeFile(file);
    if (!validation.valid) {
      setErrors((prev) => ({ ...prev, resume: validation.error }));
      setResumeFileName('');
      setResumeFileSize('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setErrors((prev) => ({ ...prev, resume: undefined }));
    setResumeFileName(file.name);
    setResumeFileSize(formatFileSize(file.size));
  };

  const handleRemoveResume = () => {
    setResumeFileName('');
    setResumeFileSize('');
    setErrors((prev) => ({ ...prev, resume: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const nextErrors: SignupErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Full name is required.';
    }

    const phoneCheck = validateMobileNumber(phone);
    if (!phoneCheck.valid) {
      nextErrors.phone = phoneCheck.error;
    }

    const emailCheck = validateEmail(signupEmail);
    if (!emailCheck.valid) {
      nextErrors.email = emailCheck.error;
    }

    const passwordCheck = validatePassword(signupPassword);
    if (!passwordCheck.valid) {
      nextErrors.password = passwordCheck.error;
    }

    if (!stateName.trim()) {
      nextErrors.state = 'Please select your State or Union Territory.';
    }

    if (!district.trim()) {
      nextErrors.district = 'Please select your District.';
    }

    if (!captchaAnswer.trim()) {
      setCaptchaError('Please enter the 5-character CAPTCHA code.');
    } else {
      setCaptchaError('');
    }

    if (Object.keys(nextErrors).length > 0 || !captchaAnswer.trim()) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    const result = await signupUser({
      name: name.trim(),
      email: signupEmail.trim(),
      phone: `+91 ${phone}`,
      password: signupPassword,
      state: stateName.trim(),
      district: district.trim(),
      education,
      targetRole,
      resumeFileName: resumeFileName || undefined,
      resumeFileSize: resumeFileSize || undefined,
      captchaId,
      captchaAnswer: captchaAnswer.trim(),
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setServerError(result.error || 'Could not create account.');
      void loadCaptcha();
      return;
    }

    setName('');
    setPhone('');
    setSignupEmail('');
    setSignupPassword('');
    setStateName('');
    setDistrict('');
    setResumeFileName('');
    setResumeFileSize('');
    setCaptchaAnswer('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F6F8F7] py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl border border-[#D4E0DC] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand & Platform Showcase Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0B2620] via-[#10352D] to-[#144238] text-white p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-3">
              <BrandLogo size="lg" />
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  KaushalSetu <span className="text-amber-400">AI</span>
                </h1>
                <p className="text-xs text-amber-300 font-medium">Bridge Your Skills to Your Future</p>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[11px] font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Pan-India Rural Youth Career Portal</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
                {authMode === 'login'
                  ? 'Sign In to Access AI Job Matching'
                  : 'Create Your Candidate Profile'}
              </h2>
              <p className="text-xs sm:text-sm text-[#CBE3DC] mt-2.5 leading-relaxed">
                Create your account, upload your resume, and select your exact State &amp; District across India. After signing up, pass proctored online skill assessments to verify skills on your profile.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#23594D] h-44 bg-[#0F322A] relative">
              <img
                src={heroYouthImg}
                alt="Rural Indian engineering students working with digital job tools"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2620]/90 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-white">36 States &amp; UTs Mapped</span>
                <span className="font-mono text-amber-300 font-bold">{jobs.length}+ Active Roles</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-[#D1E6E0]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Covers all 28 States &amp; 8 Union Territories with district-level selection.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Protected with database persistence, scrypt password hashing &amp; live CAPTCHA.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Each login session stays active for 30 minutes with top-right live countdown.</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#1E5045] flex items-center justify-between text-xs">
            <span className="text-[#9CC2B8]">Want to browse openings first?</span>
            <button
              type="button"
              onClick={() => setActiveView('jobs')}
              className="text-amber-300 hover:text-amber-200 font-semibold underline underline-offset-4"
            >
              Browse Jobs →
            </button>
          </div>
        </div>

        {/* Right Full Sign In / Sign Up Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center">
          {/* Segmented Mode Tabs */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {authMode === 'login' ? 'Candidate Sign In' : 'Candidate Sign Up (Free)'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {authMode === 'login'
                  ? 'Enter your saved email or 10-digit mobile number and password.'
                  : 'All fields marked with * including State & District are compulsory.'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              data-testid="auth-tab-login"
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                authMode === 'login'
                  ? 'bg-[#0B2620] text-amber-300 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              data-testid="auth-tab-signup"
              onClick={() => setAuthMode('signup')}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                authMode === 'signup'
                  ? 'bg-[#0B2620] text-amber-300 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Sign Up (New Account)</span>
            </button>
          </div>

          {serverError && (
            <div
              className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4 text-xs sm:text-sm">
              <div>
                <label htmlFor="login-identifier" className="block font-semibold text-slate-700 mb-1.5">
                  Registered Email ID or 10-Digit Mobile <span className="text-rose-500">*</span>
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="e.g. anjali.sharma@gmail.com or 9835041234"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-700 focus:bg-white outline-none text-slate-900"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block font-semibold text-slate-700 mb-1.5">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-700 focus:bg-white outline-none text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <span className="text-[11px] text-slate-500 block mt-1.5">
                  New to KaushalSetu AI? Switch to the Sign Up tab above to save your profile in our database.
                </span>
              </div>

              <CaptchaField
                id="login-captcha"
                captchaId={captchaId}
                imageUrl={captchaImageUrl}
                answer={captchaAnswer}
                onAnswerChange={(val) => {
                  setCaptchaAnswer(val);
                  if (captchaError && val.trim()) setCaptchaError('');
                }}
                onRefresh={loadCaptcha}
                loading={captchaLoading}
                error={captchaError}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>{isSubmitting ? 'Signing In...' : 'Sign In & Start 30-Min Session'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} noValidate className="space-y-3.5 text-xs">
              {/* Row 1: Full Name & Mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="signup-name" className="block font-semibold text-slate-700 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name && e.target.value.trim()) {
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="e.g. Anjali Sharma"
                    aria-invalid={Boolean(errors.name)}
                    className={`w-full p-2.5 bg-slate-50 border rounded-xl focus:bg-white outline-none text-slate-900 ${
                      errors.name ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-emerald-700'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="signup-mobile" className="block font-semibold text-slate-700">
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <span
                      className={`text-[10px] font-mono tabular-nums ${
                        phone.length === 10 ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {phone.length}/10 digits
                    </span>
                  </div>
                  <div
                    className={`flex items-center bg-slate-50 border rounded-xl overflow-hidden focus-within:bg-white ${
                      errors.phone
                        ? 'border-rose-400 focus-within:border-rose-500'
                        : 'border-slate-200 focus-within:border-emerald-700'
                    }`}
                  >
                    <span className="px-2.5 py-2.5 bg-slate-100 border-r border-slate-200 text-slate-600 font-mono font-semibold flex items-center gap-1 shrink-0">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      +91
                    </span>
                    <input
                      id="signup-mobile"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      required
                      value={phone}
                      onChange={handlePhoneChange}
                      placeholder="9835041234"
                      aria-invalid={Boolean(errors.phone)}
                      className="w-full px-2.5 py-2.5 bg-transparent outline-none font-mono tabular-nums text-slate-900"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Row 2: Email ID & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="signup-email" className="block font-semibold text-slate-700 mb-1">
                    Email ID <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      id="signup-email"
                      type="email"
                      required
                      value={signupEmail}
                      onChange={handleEmailChange}
                      placeholder="e.g. anjali.sharma@gmail.com"
                      aria-invalid={Boolean(errors.email)}
                      className={`w-full pl-8 pr-3 py-2.5 bg-slate-50 border rounded-xl focus:bg-white outline-none text-slate-900 ${
                        errors.email ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-emerald-700'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="signup-password" className="block font-semibold text-slate-700 mb-1">
                    Create Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      id="signup-password"
                      type={showSignupPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={signupPassword}
                      onChange={handleSignupPasswordChange}
                      placeholder="Minimum 6 characters"
                      aria-invalid={Boolean(errors.password)}
                      className={`w-full pl-8 pr-9 py-2.5 bg-slate-50 border rounded-xl focus:bg-white outline-none text-slate-900 ${
                        errors.password
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-emerald-700'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                      aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                    >
                      {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.password}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Row 3: Compulsory All-India State & Cascading District */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="signup-state" className="block font-semibold text-slate-700 mb-1">
                    State / Union Territory of India <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="signup-state"
                    required
                    value={stateName}
                    onChange={handleStateChange}
                    aria-invalid={Boolean(errors.state)}
                    className={`w-full p-2.5 bg-slate-50 border rounded-xl focus:bg-white outline-none text-slate-800 ${
                      errors.state ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-emerald-700'
                    }`}
                  >
                    <option value="">-- Select State / UT ({INDIA_STATES.length}) --</option>
                    {INDIA_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.state}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="signup-district" className="block font-semibold text-slate-700 mb-1">
                    District <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="signup-district"
                    required
                    disabled={!stateName}
                    value={district}
                    onChange={handleDistrictChange}
                    aria-invalid={Boolean(errors.district)}
                    className={`w-full p-2.5 bg-slate-50 border rounded-xl focus:bg-white outline-none text-slate-800 disabled:opacity-60 disabled:cursor-not-allowed ${
                      errors.district
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-700'
                    }`}
                  >
                    <option value="">
                      {stateName
                        ? `-- Select District (${availableDistricts.length}) --`
                        : 'Select State / UT first'}
                    </option>
                    {availableDistricts.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                  {errors.district && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.district}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Highest Qualification */}
              <div>
                <label htmlFor="signup-education" className="block font-semibold text-slate-700 mb-1">
                  Highest Qualification
                </label>
                <select
                  id="signup-education"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-700 outline-none text-slate-700"
                >
                  <option value="B.Tech Computer Science / IT">B.Tech Computer Science / IT</option>
                  <option value="Diploma in Engineering (CS/EE/Civil)">Diploma in Engineering</option>
                  <option value="BCA / MCA">BCA / MCA</option>
                  <option value="B.Sc / B.Com / Any Graduate">B.Sc / B.Com / Any Graduate</option>
                  <option value="ITI / Vocational Skill Certified">ITI / Vocational Skill Certified</option>
                </select>
              </div>

              {/* Upload User Resume */}
              <div>
                <label htmlFor="signup-resume" className="block font-semibold text-slate-700 mb-1">
                  Upload Resume (PDF, DOC, DOCX)
                </label>
                <input
                  ref={fileInputRef}
                  id="signup-resume"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleResumeChange}
                  className="sr-only"
                />

                {resumeFileName ? (
                  <div className="p-2.5 rounded-xl border border-emerald-400 bg-emerald-50/70 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">{resumeFileName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{resumeFileSize} · Ready</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[11px] text-emerald-800 hover:underline font-semibold"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                        aria-label="Remove uploaded resume"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full p-2.5 rounded-xl border border-dashed text-center transition-colors flex items-center justify-center gap-2 ${
                      errors.resume
                        ? 'border-rose-400 bg-rose-50/40 text-rose-700'
                        : 'border-slate-300 bg-slate-50 hover:bg-emerald-50/40 hover:border-emerald-600 text-slate-600'
                    }`}
                  >
                    <Upload className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Choose Resume File (.pdf, .doc, .docx · Max 5MB)</span>
                  </button>
                )}

                {errors.resume && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{errors.resume}</span>
                  </p>
                )}
              </div>

              <CaptchaField
                id="signup-captcha"
                captchaId={captchaId}
                imageUrl={captchaImageUrl}
                answer={captchaAnswer}
                onAnswerChange={(val) => {
                  setCaptchaAnswer(val);
                  if (captchaError && val.trim()) setCaptchaError('');
                }}
                onRefresh={loadCaptcha}
                loading={captchaLoading}
                error={captchaError}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60 text-sm"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isSubmitting ? 'Saving Account to Database...' : 'Create Account & Start Matching'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};
