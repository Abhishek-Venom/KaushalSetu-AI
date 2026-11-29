import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useJobContext } from '../context/JobContext';
import { CaptchaField } from './CaptchaField';
import { computeRemainingSeconds, formatSessionCountdown, isSessionWarning } from '../utils/sessionTimer';
import type { AdminApplicationItem, AdminCandidateSummary, Application, Job } from '../types';
import {
  ShieldCheck,
  Briefcase,
  Users,
  FileCheck,
  Plus,
  Trash2,
  Lock,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  Ban,
  UserCheck,
  Sparkles,
  KeyRound,
} from 'lucide-react';

const APPLICATION_STATUSES: Application['status'][] = [
  'Submitted',
  'Under Review',
  'Interview Shortlisted',
  'Assessment Pending',
  'Offer Extended',
];

const JOB_CATEGORIES = [
  'IT & Software Development',
  'Agri-Tech & Logistics',
  'Digital Services & E-Governance',
  'Rural Banking & Finance',
  'Solar & Renewable Energy',
  'Telecom & Networking',
];

export const AdminConsoleView: React.FC = () => {
  const { setActiveView, setJobsList, showNotification } = useJobContext();

  const [statusLoading, setStatusLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [adminExpiresAt, setAdminExpiresAt] = useState<number | null>(null);
  const [adminRemainingSeconds, setAdminRemainingSeconds] = useState(0);

  const adminTokenRef = useRef<string | null>(null);

  // Auth form fields
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // CAPTCHA fields
  const [captchaId, setCaptchaId] = useState('');
  const [captchaImageUrl, setCaptchaImageUrl] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // Dashboard data
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications' | 'candidates'>('jobs');
  const [adminJobs, setAdminJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<AdminCandidateSummary[]>([]);
  const [adminApplications, setAdminApplications] = useState<AdminApplicationItem[]>([]);
  const [stats, setStats] = useState({
    totalCandidates: 0,
    totalJobs: 0,
    totalApplications: 0,
    shortlistedCount: 0,
  });

  // New Job modal/drawer form
  const [showNewJobForm, setShowNewJobForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobCategory, setJobCategory] = useState(JOB_CATEGORIES[0]);
  const [jobDistrict, setJobDistrict] = useState('');
  const [jobState, setJobState] = useState('Bihar');
  const [jobSalary, setJobSalary] = useState('₹2.8 - ₹3.6 LPA');
  const [jobVacancies, setJobVacancies] = useState('5');
  const [jobType, setJobType] = useState<Job['jobType']>('Full-time');
  const [workMode, setWorkMode] = useState<Job['workMode']>('Hybrid');
  const [jobSkills, setJobSkills] = useState('HTML5 & CSS3, JavaScript, Communication');
  const [jobDescription, setJobDescription] = useState('');
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [confirmDeleteJobId, setConfirmDeleteJobId] = useState<string | null>(null);

  const adminFetch = useCallback(async (url: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers || {});
    headers.set('X-Requested-With', 'KaushalSetu');
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (adminTokenRef.current) {
      headers.set('X-Admin-Authorization', `Bearer ${adminTokenRef.current}`);
    }
    const res = await fetch(url, {
      ...init,
      headers,
      credentials: 'same-origin',
    });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  }, []);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await fetch('/api/captcha', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.captchaId && data.imageUrl) {
        setCaptchaId(data.captchaId);
        setCaptchaImageUrl(data.imageUrl);
        setCaptchaAnswer('');
      }
    } catch {
      // Ignore transient error
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  const fetchOverview = useCallback(async () => {
    const { res, data } = await adminFetch('/api/admin/overview');
    if (res.status === 401) {
      adminTokenRef.current = null;
      setAuthenticated(false);
      setAdminExpiresAt(null);
      return;
    }
    if (res.ok) {
      if (Array.isArray(data.jobs)) {
        setAdminJobs(data.jobs);
        setJobsList(data.jobs);
      }
      setCandidates(Array.isArray(data.candidates) ? data.candidates : []);
      setAdminApplications(Array.isArray(data.applications) ? data.applications : []);
      if (data.stats) setStats(data.stats);
    }
  }, [adminFetch, setJobsList]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      setStatusLoading(true);
      try {
        const { res, data } = await adminFetch('/api/admin/status');
        if (!active || !res.ok) return;
        setSetupRequired(Boolean(data.setupRequired));
        setEnvConfigured(Boolean(data.envConfigured));
        if (data.authenticated) {
          setAuthenticated(true);
          setAdminExpiresAt(typeof data.expiresAt === 'number' ? data.expiresAt : null);
          await fetchOverview();
        } else {
          setAuthenticated(false);
          await loadCaptcha();
        }
      } finally {
        if (active) setStatusLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [adminFetch, fetchOverview, loadCaptcha]);

  const handleAdminLogout = useCallback(
    async (expired = false) => {
      try {
        await adminFetch('/api/admin/logout', { method: 'POST' });
      } catch {
        // Ignore network errors
      }
      adminTokenRef.current = null;
      setAuthenticated(false);
      setAdminExpiresAt(null);
      setAdminRemainingSeconds(0);
      await loadCaptcha();
      showNotification(
        expired ? 'Admin session expired after 30 minutes.' : 'Signed out of Admin Console.',
        'info'
      );
    },
    [adminFetch, loadCaptcha, showNotification]
  );

  useEffect(() => {
    if (!authenticated || !adminExpiresAt) {
      setAdminRemainingSeconds(0);
      return;
    }
    const tick = () => {
      const secs = computeRemainingSeconds(adminExpiresAt);
      setAdminRemainingSeconds(secs);
      if (secs <= 0) {
        void handleAdminLogout(true);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [authenticated, adminExpiresAt, handleAdminLogout]);

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.trim().length < 8) {
      setAuthError('Choose an admin passcode with at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    if (!captchaAnswer.trim()) {
      setAuthError('Please enter the 5-character CAPTCHA code.');
      return;
    }

    setAuthSubmitting(true);
    const { res, data } = await adminFetch('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({
        passcode: passcode.trim(),
        captchaId,
        captchaAnswer: captchaAnswer.trim(),
      }),
    });
    setAuthSubmitting(false);

    if (!res.ok) {
      setAuthError(data.error || 'Failed to configure admin passcode.');
      void loadCaptcha();
      return;
    }

    adminTokenRef.current = data.token || null;
    setSetupRequired(false);
    setAuthenticated(true);
    setAdminExpiresAt(data.expiresAt || null);
    setPasscode('');
    setConfirmPasscode('');
    setCaptchaAnswer('');
    showNotification('Admin Console passcode claimed & unlocked.', 'success');
    await fetchOverview();
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcode.trim()) {
      setAuthError('Please enter the admin passcode.');
      return;
    }
    if (!captchaAnswer.trim()) {
      setAuthError('Please enter the 5-character CAPTCHA code.');
      return;
    }

    setAuthSubmitting(true);
    const { res, data } = await adminFetch('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        passcode: passcode.trim(),
        captchaId,
        captchaAnswer: captchaAnswer.trim(),
      }),
    });
    setAuthSubmitting(false);

    if (!res.ok) {
      setAuthError(data.error || 'Invalid admin passcode.');
      void loadCaptcha();
      return;
    }

    adminTokenRef.current = data.token || null;
    setAuthenticated(true);
    setAdminExpiresAt(data.expiresAt || null);
    setPasscode('');
    setCaptchaAnswer('');
    showNotification('Signed in to Admin Console.', 'success');
    await fetchOverview();
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSkills = jobSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const { res, data } = await adminFetch('/api/admin/jobs', {
      method: 'POST',
      body: JSON.stringify({
        title: jobTitle,
        company: jobCompany,
        category: jobCategory,
        district: jobDistrict,
        state: jobState,
        salary: jobSalary,
        vacancies: Number(jobVacancies) || 5,
        jobType,
        workMode,
        requiredSkills: parsedSkills,
        description: jobDescription,
      }),
    });
    if (!res.ok) {
      showNotification(data.error || 'Unable to create job posting.', 'error');
      return;
    }
    if (Array.isArray(data.jobs)) {
      setAdminJobs(data.jobs);
      setJobsList(data.jobs);
    }
    setShowNewJobForm(false);
    setJobTitle('');
    setJobCompany('');
    setJobDistrict('');
    setJobDescription('');
    showNotification(`Published "${data.job?.title}" to KaushalSetu AI.`, 'success');
    await fetchOverview();
  };

  const handleToggleRuralFriendly = async (job: Job) => {
    const { res, data } = await adminFetch(`/api/admin/jobs/${encodeURIComponent(job.id)}`, {
      method: 'PUT',
      body: JSON.stringify({ isRuralFriendly: !job.isRuralFriendly }),
    });
    if (!res.ok) {
      showNotification(data.error || 'Failed to update job.', 'error');
      return;
    }
    if (Array.isArray(data.jobs)) {
      setAdminJobs(data.jobs);
      setJobsList(data.jobs);
    }
    showNotification(`Updated rural-friendly status for "${job.title}".`, 'success');
  };

  const handleIncrementVacancies = async (job: Job, delta: number) => {
    const nextVacancies = Math.max(1, job.vacancies + delta);
    const { res, data } = await adminFetch(`/api/admin/jobs/${encodeURIComponent(job.id)}`, {
      method: 'PUT',
      body: JSON.stringify({ vacancies: nextVacancies }),
    });
    if (!res.ok) {
      showNotification(data.error || 'Failed to update vacancies.', 'error');
      return;
    }
    if (Array.isArray(data.jobs)) {
      setAdminJobs(data.jobs);
      setJobsList(data.jobs);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    const { res, data } = await adminFetch(`/api/admin/jobs/${encodeURIComponent(jobId)}`, {
      method: 'DELETE',
    });
    setConfirmDeleteJobId(null);
    if (!res.ok) {
      showNotification(data.error || 'Unable to remove job.', 'error');
      return;
    }
    if (Array.isArray(data.jobs)) {
      setAdminJobs(data.jobs);
      setJobsList(data.jobs);
    }
    showNotification('Job posting deleted.', 'info');
    await fetchOverview();
  };

  const handleStatusChange = async (userId: string, appId: string, status: Application['status']) => {
    const { res, data } = await adminFetch(
      `/api/admin/applications/${encodeURIComponent(userId)}/${encodeURIComponent(appId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
    if (!res.ok) {
      showNotification(data.error || 'Unable to update application status.', 'error');
      return;
    }
    showNotification(`Application status updated to "${status}".`, 'success');
    await fetchOverview();
  };

  const handleToggleSuspendUser = async (candidate: AdminCandidateSummary) => {
    const nextSuspended = !candidate.profile.suspended;
    const { res, data } = await adminFetch(`/api/admin/users/${encodeURIComponent(candidate.profile.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ suspended: nextSuspended }),
    });
    if (!res.ok) {
      showNotification(data.error || 'Failed to update candidate status.', 'error');
      return;
    }
    showNotification(
      nextSuspended
        ? `Suspended ${candidate.profile.name} and revoked active sessions.`
        : `Reactivated ${candidate.profile.name}.`,
      'info'
    );
    await fetchOverview();
  };

  const handleDeleteCandidate = async (userId: string) => {
    const { res, data } = await adminFetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
    setConfirmDeleteUserId(null);
    if (!res.ok) {
      showNotification(data.error || 'Unable to delete candidate.', 'error');
      return;
    }
    showNotification('Candidate account removed.', 'info');
    await fetchOverview();
  };

  if (statusLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F6F8F7] text-sm text-slate-500">
        Loading Admin Console...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-[78vh] py-12 px-4 flex items-center justify-center">
        <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="relative bg-gradient-to-br from-[#261322] via-[#381B31] to-[#4A223F] text-white p-6 overflow-hidden">
            <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-400/15 border border-rose-300/35 text-rose-200 text-[11px] font-semibold mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-rose-300" />
                <span>KaushalSetu AI Administration</span>
              </div>
              <h1 className="text-xl font-extrabold text-white">
                {setupRequired ? 'First-Run Admin Setup' : 'Admin Console Sign In'}
              </h1>
              <p className="text-xs text-rose-100/85 mt-1">
                {setupRequired
                  ? 'Set an initial administrator passcode to manage jobs, applications, and candidate accounts.'
                  : 'Sign in with your administrator passcode and CAPTCHA verification.'}
              </p>
            </div>
          </div>

          <div className="p-6">
            {envConfigured && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Protected by server environment secret (`ADMIN_PASSCODE`).</span>
              </div>
            )}

            {authError && (
              <div
                className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2"
                role="alert"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {setupRequired ? (
              <form onSubmit={handleAdminClaim} className="space-y-4 text-xs" noValidate>
                <div>
                  <label htmlFor="admin-claim-passcode" className="block font-semibold text-slate-700 mb-1">
                    Create Admin Passcode (min 8 chars) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
                    <input
                      id="admin-claim-passcode"
                      type="password"
                      required
                      minLength={8}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter strong admin passcode"
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-claim-confirm" className="block font-semibold text-slate-700 mb-1">
                    Confirm Admin Passcode <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="admin-claim-confirm"
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter admin passcode"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                  />
                </div>

                <CaptchaField
                  id="admin-claim-captcha"
                  captchaId={captchaId}
                  imageUrl={captchaImageUrl}
                  answer={captchaAnswer}
                  onAnswerChange={setCaptchaAnswer}
                  onRefresh={loadCaptcha}
                  loading={captchaLoading}
                />

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="btn-sheen w-full py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-xl transition-colors shadow disabled:opacity-60"
                >
                  {authSubmitting ? 'Saving Admin Passcode...' : 'Claim Admin Access & Open Console'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminLogin} className="space-y-4 text-xs" noValidate>
                <div>
                  <label htmlFor="admin-login-passcode" className="block font-semibold text-slate-700 mb-1">
                    Administrator Passcode <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
                    <input
                      id="admin-login-passcode"
                      type="password"
                      required
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter administrator passcode"
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <CaptchaField
                  id="admin-login-captcha"
                  captchaId={captchaId}
                  imageUrl={captchaImageUrl}
                  answer={captchaAnswer}
                  onAnswerChange={setCaptchaAnswer}
                  onRefresh={loadCaptcha}
                  loading={captchaLoading}
                />

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="btn-sheen w-full py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-xl transition-colors shadow disabled:opacity-60"
                >
                  {authSubmitting ? 'Verifying...' : 'Sign In to Admin Console'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-500">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <button onClick={() => setActiveView('home')} className="hover:underline">
              KaushalSetu AI
            </button>
            <span>/</span>
            <span className="text-slate-800 font-medium">Admin Controls</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {adminRemainingSeconds > 0 && (
              <span
                data-testid="admin-session-timer"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono tabular-nums text-xs whitespace-nowrap ${
                  isSessionWarning(adminRemainingSeconds)
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Admin session: {formatSessionCountdown(adminRemainingSeconds)}</span>
              </span>
            )}
            <button
              onClick={() => handleAdminLogout(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-rose-700 hover:bg-rose-50 font-semibold text-xs whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Lock Console</span>
            </button>
          </div>
        </div>

        {/* Titanium Crimson Admin Header */}
        <div className="relative bg-gradient-to-br from-[#261322] via-[#381B31] to-[#4A223F] text-white rounded-2xl p-6 border border-[#5C2D4F] shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
          <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-400/15 border border-rose-300/35 text-rose-200 text-[11px] font-semibold mb-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-rose-300" />
              <span>Platform Governance &amp; Placement Operations</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">KaushalSetu AI Admin Controls</h1>
            <p className="text-xs text-rose-100/85 mt-1">
              Publish fresher openings, review candidate applications across districts, and moderate user access.
            </p>
          </div>

          <button
            onClick={() => {
              setActiveTab('jobs');
              setShowNewJobForm((v) => !v);
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B2620] font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{showNewJobForm ? 'Close Job Form' : 'Post New Job Opening'}</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Active Job Openings</div>
            <div className="text-2xl font-extrabold text-[#0B2620] font-mono tabular-nums mt-1">
              {stats.totalJobs}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Registered Candidates</div>
            <div className="text-2xl font-extrabold text-[#0B2620] font-mono tabular-nums mt-1">
              {stats.totalCandidates}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Submitted Applications</div>
            <div className="text-2xl font-extrabold text-emerald-700 font-mono tabular-nums mt-1">
              {stats.totalApplications}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Shortlisted / Offers</div>
            <div className="text-2xl font-extrabold text-amber-600 font-mono tabular-nums mt-1">
              {stats.shortlistedCount}
            </div>
          </div>
        </div>

        {/* Post New Job Form */}
        {showNewJobForm && (
          <form
            onSubmit={handleCreateJob}
            className="bg-white p-6 rounded-2xl border border-emerald-300 shadow-sm space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                Publish Verified Fresher Opening
              </h2>
              <button
                type="button"
                onClick={() => setShowNewJobForm(false)}
                className="text-slate-400 hover:text-slate-600 font-semibold"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Junior React Trainee"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company *</label>
                <input
                  type="text"
                  required
                  value={jobCompany}
                  onChange={(e) => setJobCompany(e.target.value)}
                  placeholder="e.g. GraminTech Labs"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sector</label>
                <select
                  value={jobCategory}
                  onChange={(e) => setJobCategory(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">District *</label>
                <input
                  type="text"
                  required
                  value={jobDistrict}
                  onChange={(e) => setJobDistrict(e.target.value)}
                  placeholder="e.g. Darbhanga"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={jobState}
                  onChange={(e) => setJobState(e.target.value)}
                  placeholder="e.g. Bihar"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Salary / Stipend *</label>
                <input
                  type="text"
                  required
                  value={jobSalary}
                  onChange={(e) => setJobSalary(e.target.value)}
                  placeholder="₹2.8 - ₹3.6 LPA"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vacancies</label>
                <input
                  type="number"
                  min={1}
                  value={jobVacancies}
                  onChange={(e) => setJobVacancies(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Job Type</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value as Job['jobType'])}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Apprenticeship">Apprenticeship</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Work Mode</label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as Job['workMode'])}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
                >
                  <option value="On-site">On-site</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Required Skills (comma-separated) *
              </label>
              <input
                type="text"
                required
                value={jobSkills}
                onChange={(e) => setJobSkills(e.target.value)}
                placeholder="React, JavaScript, Git & GitHub"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Job Description *</label>
              <textarea
                required
                rows={2}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Describe role responsibilities and rural fresher eligibility..."
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-sm"
              >
                Publish Job Opening
              </button>
            </div>
          </form>
        )}

        {/* Tabbed Management Console */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="border-b border-slate-200 px-6 pt-3 flex flex-wrap gap-5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('jobs')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'jobs'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Manage Jobs ({adminJobs.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('applications')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'applications'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>Candidate Applications ({adminApplications.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('candidates')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'candidates'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Registered Candidates ({candidates.length})</span>
            </button>
          </div>

          <div className="p-6">
            {/* Tab 1: Jobs */}
            {activeTab === 'jobs' && (
              <div className="divide-y divide-slate-100">
                {adminJobs.map((job) => (
                  <div
                    key={job.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{job.title}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                          {job.workMode}
                        </span>
                        {job.isRuralFriendly && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                            Rural Friendly
                          </span>
                        )}
                      </div>
                      <div className="text-slate-500 flex flex-wrap gap-2">
                        <span className="font-semibold text-slate-700">{job.company}</span>
                        <span>·</span>
                        <span>{job.location}</span>
                        <span>·</span>
                        <span className="font-mono text-slate-700">{job.salary}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                        <button
                          type="button"
                          onClick={() => handleIncrementVacancies(job, -1)}
                          className="px-2 py-1 text-slate-600 hover:bg-slate-200 rounded-l-lg font-bold"
                          aria-label={`Decrease vacancies for ${job.title}`}
                        >
                          -
                        </button>
                        <span className="px-2.5 py-1 font-mono tabular-nums text-slate-800">
                          {job.vacancies} seats
                        </span>
                        <button
                          type="button"
                          onClick={() => handleIncrementVacancies(job, 1)}
                          className="px-2 py-1 text-slate-600 hover:bg-slate-200 rounded-r-lg font-bold"
                          aria-label={`Increase vacancies for ${job.title}`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleRuralFriendly(job)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-emerald-50 text-slate-700 font-medium"
                      >
                        {job.isRuralFriendly ? 'Unmark Rural Badge' : 'Mark Rural Friendly'}
                      </button>

                      {confirmDeleteJobId === job.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-semibold"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteJobId(null)}
                            className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteJobId(job.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete job"
                          aria-label={`Delete ${job.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 2: Applications */}
            {activeTab === 'applications' && (
              <div className="space-y-3">
                {adminApplications.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-10">No candidate applications submitted yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {adminApplications.map((item) => (
                      <div
                        key={`${item.userId}-${item.application.id}`}
                        className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{item.application.jobTitle}</span>
                            <span className="text-slate-500">at {item.application.company}</span>
                          </div>
                          <div className="text-slate-600 flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-emerald-800">{item.application.applicantName}</span>
                            <span>·</span>
                            <span>{item.userEmail}</span>
                            <span>·</span>
                            <span>{item.userDistrict}</span>
                            <span>·</span>
                            <span>Applied {item.application.appliedDate}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label className="text-[11px] font-semibold text-slate-500">Status:</label>
                          <select
                            value={item.application.status}
                            onChange={(e) =>
                              handleStatusChange(
                                item.userId,
                                item.application.id,
                                e.target.value as Application['status']
                              )
                            }
                            aria-label={`Application status for ${item.application.applicantName}`}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-900 focus:border-emerald-700 outline-none"
                          >
                            {APPLICATION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Candidates */}
            {activeTab === 'candidates' && (
              <div className="divide-y divide-slate-100">
                {candidates.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    No registered candidates in the database yet. New sign ups will appear here automatically.
                  </p>
                ) : (
                  candidates.map((cand) => (
                    <div
                      key={cand.profile.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{cand.profile.name}</span>
                          {cand.profile.suspended ? (
                            <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                              Suspended
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          )}
                        </div>
                        <div className="text-slate-600 flex flex-wrap items-center gap-2">
                          <span>{cand.profile.email}</span>
                          <span>·</span>
                          <span className="font-mono">{cand.profile.phone}</span>
                          <span>·</span>
                          <span>
                            {cand.profile.district}, {cand.profile.state}
                          </span>
                          <span>·</span>
                          <span>{cand.profile.skills.length} skills</span>
                          <span>·</span>
                          <span>{cand.applicationCount} applications</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSuspendUser(cand)}
                          className={`px-3 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1.5 ${
                            cand.profile.suspended
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                          }`}
                        >
                          {cand.profile.suspended ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" /> Reactivate
                            </>
                          ) : (
                            <>
                              <Ban className="w-3.5 h-3.5" /> Suspend
                            </>
                          )}
                        </button>

                        {confirmDeleteUserId === cand.profile.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteCandidate(cand.profile.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-semibold"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUserId(null)}
                              className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUserId(cand.profile.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete candidate account"
                            aria-label={`Delete ${cand.profile.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
