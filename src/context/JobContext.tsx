import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import {
  Job,
  UserProfile,
  Application,
  SkillTestAttemptStart,
  SkillTestSubmitResult,
  SkillTestViolationReason,
} from '../types';
import { SAMPLE_JOBS } from '../data/sampleJobs';
import { SESSION_TOKEN_STORAGE_KEY } from '../data/skillTestCatalog';
import {
  SESSION_CRITICAL_SECONDS,
  SESSION_DURATION_MS,
  SESSION_WARNING_SECONDS,
  computeRemainingSeconds,
} from '../utils/sessionTimer';

export type AppView =
  | 'home'
  | 'jobs'
  | 'skills'
  | 'tools'
  | 'dashboard'
  | 'about'
  | 'admin'
  | 'auth'
  | 'skill-test';

interface JobFiltersState {
  keyword: string;
  location: string;
  state: string;
  category: string;
  jobType: string;
  experienceLevel: string;
  minSalary: number;
  workMode: string;
  onlyHighMatch: boolean;
  sortBy: 'relevance' | 'newest' | 'salary-high';
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

export interface StartSkillTestResponse {
  ok: boolean;
  attempt?: SkillTestAttemptStart;
  error?: string;
}

export interface SubmitSkillTestResponse {
  ok: boolean;
  result?: SkillTestSubmitResult;
  error?: string;
}

interface JobContextType {
  jobs: Job[];
  currentUser: UserProfile | null;
  authHydrated: boolean;
  sessionToken: string | null;
  sessionExpiresAt: number | null;
  remainingSeconds: number;
  savedJobIds: string[];
  applications: Application[];
  filters: JobFiltersState;
  activeView: AppView;
  dashboardTab: 'recommended' | 'saved' | 'applications';
  authMode: 'login' | 'signup';
  skillTestTarget: string;
  selectedJob: Job | null;
  applyJobModal: Job | null;
  compareJobIds: string[];
  compareModalOpen: boolean;
  commandPaletteOpen: boolean;
  notification: { message: string; type: 'success' | 'info' | 'error' } | null;

  // Actions
  setActiveView: (view: AppView) => void;
  setDashboardTab: (tab: 'recommended' | 'saved' | 'applications') => void;
  setAuthMode: (mode: 'login' | 'signup') => void;
  openAuthPage: (mode?: 'login' | 'signup') => void;
  refreshJobs: () => Promise<void>;
  setJobsList: (jobs: Job[]) => void;
  setSelectedJob: (job: Job | null) => void;
  setApplyJobModal: (job: Job | null) => void;
  toggleCompareJob: (jobId: string) => void;
  clearCompareJobs: () => void;
  setCompareModalOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  updateFilters: (partial: Partial<JobFiltersState>) => void;
  resetFilters: () => void;
  toggleSaveJob: (jobId: string) => Promise<void>;
  isJobSaved: (jobId: string) => boolean;
  submitApplication: (
    job: Job,
    details: { name: string; phone: string; note: string; expectedSalary: string }
  ) => Promise<boolean>;
  withdrawApplication: (appId: string) => Promise<void>;
  startSkillTest: (skill: string) => Promise<StartSkillTestResponse>;
  submitSkillTest: (
    attemptId: string,
    answers: Record<string, number>,
    violationReason?: SkillTestViolationReason | null
  ) => Promise<SubmitSkillTestResponse>;
  removeSkillFromProfile: (skill: string) => Promise<void>;
  updateTargetRole: (role: string) => Promise<void>;
  loginUser: (
    identifier: string,
    password: string,
    captcha?: { captchaId: string; captchaAnswer: string }
  ) => Promise<AuthActionResult>;
  signupUser: (
    profile: Partial<UserProfile> & {
      password: string;
      captchaId?: string;
      captchaAnswer?: string;
    }
  ) => Promise<AuthActionResult>;
  updateUserResume: (fileName: string, fileSize: string) => Promise<void>;
  logoutUser: (reason?: 'manual' | 'expired') => Promise<void>;
  showNotification: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const initialFilters: JobFiltersState = {
  keyword: '',
  location: '',
  state: '',
  category: '',
  jobType: '',
  experienceLevel: '',
  minSalary: 0,
  workMode: '',
  onlyHighMatch: false,
  sortBy: 'relevance',
};

const SKILL_TEST_CHANNEL_NAME = 'ks_skill_test_channel';

function getInitialRouteState(): { view: AppView; skill: string; initialToken: string | null } {
  if (typeof window === 'undefined') {
    return { view: 'auth', skill: '', initialToken: null };
  }

  let initialToken: string | null = null;
  const rawHash = window.location.hash || '';
  if (rawHash.includes('st=')) {
    const hashParams = new URLSearchParams(rawHash.startsWith('#') ? rawHash.slice(1) : rawHash);
    const hashToken = hashParams.get('st')?.trim();
    if (hashToken) {
      initialToken = hashToken;
      try {
        window.localStorage.setItem(SESSION_TOKEN_STORAGE_KEY, hashToken);
      } catch {
        // Ignore storage write errors in restricted contexts
      }
    }
    hashParams.delete('st');
    const remainingHash = hashParams.toString();
    const cleanUrl = `${window.location.pathname}${window.location.search}${remainingHash ? `#${remainingHash}` : ''}`;
    window.history.replaceState({}, '', cleanUrl);
  }

  if (!initialToken) {
    try {
      initialToken = window.localStorage.getItem(SESSION_TOKEN_STORAGE_KEY) || null;
    } catch {
      initialToken = null;
    }
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'skill-test') {
    return {
      view: 'skill-test',
      skill: (params.get('skill') || '').trim(),
      initialToken,
    };
  }
  return { view: 'auth', skill: '', initialToken };
}

const JobContext = createContext<JobContextType | undefined>(undefined);

export const JobProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const initialRoute = useRef(getInitialRouteState());
  const [jobs, setJobs] = useState<Job[]>(SAMPLE_JOBS);
  const [activeView, setActiveViewState] = useState<AppView>(initialRoute.current.view);
  const [dashboardTab, setDashboardTab] = useState<'recommended' | 'saved' | 'applications'>('recommended');
  const [skillTestTarget] = useState<string>(initialRoute.current.skill);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applyJobModal, setApplyJobModalState] = useState<Job | null>(null);
  const [compareJobIds, setCompareJobIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState<boolean>(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<JobFiltersState>(initialFilters);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authHydrated, setAuthHydrated] = useState<boolean>(false);
  const [sessionToken, setSessionToken] = useState<string | null>(initialRoute.current.initialToken);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  const authTokenRef = useRef<string | null>(initialRoute.current.initialToken);
  const sessionActiveRef = useRef(false);
  const hasUserNavigatedRef = useRef(false);
  const warnedTwoMinRef = useRef(false);
  const warnedOneMinRef = useRef(false);
  const expiringRef = useRef(false);

  const showNotification = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  }, []);

  const setActiveView = useCallback((view: AppView) => {
    hasUserNavigatedRef.current = true;
    setActiveViewState(view);
  }, []);

  const openAuthPage = useCallback((mode: 'login' | 'signup' = 'login') => {
    hasUserNavigatedRef.current = true;
    setAuthMode(mode);
    setActiveViewState('auth');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const rawApiFetch = useCallback(async (url: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers || {});
    headers.set('X-Requested-With', 'KaushalSetu');
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (authTokenRef.current) {
      headers.set('Authorization', `Bearer ${authTokenRef.current}`);
    }

    const res = await fetch(url, {
      ...init,
      headers,
      credentials: 'same-origin',
    });

    const data = await res.json().catch(() => ({}));
    return { res, data };
  }, []);

  const logoutUser = useCallback(
    async (reason: 'manual' | 'expired' = 'manual') => {
      try {
        await rawApiFetch('/api/auth/logout', { method: 'POST' });
      } catch {
        // Clear local session state regardless of network status
      }
      authTokenRef.current = null;
      setSessionToken(null);
      try {
        window.localStorage.removeItem(SESSION_TOKEN_STORAGE_KEY);
      } catch {
        // Ignore storage removal errors
      }
      sessionActiveRef.current = false;
      warnedTwoMinRef.current = false;
      warnedOneMinRef.current = false;
      expiringRef.current = false;
      setCurrentUser(null);
      setSessionExpiresAt(null);
      setRemainingSeconds(0);
      setSavedJobIds([]);
      setApplications([]);
      setApplyJobModalState(null);
      setAuthMode('login');
      setActiveViewState('auth');

      if (reason === 'expired') {
        showNotification(
          'Your 30-minute login session has expired. You have been logged out automatically.',
          'info'
        );
      } else {
        showNotification('Logged out successfully.', 'info');
      }
    },
    [rawApiFetch, showNotification]
  );

  const apiFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const result = await rawApiFetch(url, init);
      const isAuthBootstrapOrCredentialRoute =
        url === '/api/auth/me' ||
        url === '/api/auth/login' ||
        url === '/api/auth/signup' ||
        url === '/api/auth/logout';

      if (result.res.status === 401 && !isAuthBootstrapOrCredentialRoute && sessionActiveRef.current && !expiringRef.current) {
        expiringRef.current = true;
        void logoutUser('expired');
      }
      return result;
    },
    [logoutUser, rawApiFetch]
  );

  const applyAuthenticatedSession = useCallback(
    (payload: {
      token?: string;
      user: UserProfile;
      savedJobIds?: unknown;
      applications?: unknown;
      sessionExpiresAt?: number | null;
    }) => {
      const expiresAt =
        typeof payload.sessionExpiresAt === 'number' && Number.isFinite(payload.sessionExpiresAt)
          ? payload.sessionExpiresAt
          : Date.now() + SESSION_DURATION_MS;

      if (payload.token) {
        authTokenRef.current = payload.token;
        setSessionToken(payload.token);
        try {
          window.localStorage.setItem(SESSION_TOKEN_STORAGE_KEY, payload.token);
        } catch {
          // Ignore storage write errors
        }
      }
      sessionActiveRef.current = true;
      warnedTwoMinRef.current = false;
      warnedOneMinRef.current = false;
      expiringRef.current = false;

      setCurrentUser(payload.user);
      setSavedJobIds(Array.isArray(payload.savedJobIds) ? payload.savedJobIds : []);
      setApplications(Array.isArray(payload.applications) ? payload.applications : []);
      setSessionExpiresAt(expiresAt);
      setRemainingSeconds(computeRemainingSeconds(expiresAt));
    },
    []
  );

  const setApplyJobModal = (job: Job | null) => {
    if (job && !currentUser) {
      showNotification('Please sign in or create an account to apply for jobs.', 'info');
      openAuthPage('login');
      return;
    }
    setApplyJobModalState(job);
  };

  const refreshJobs = useCallback(async () => {
    try {
      const { res, data } = await rawApiFetch('/api/jobs');
      if (res.ok && Array.isArray(data.jobs)) {
        setJobs(data.jobs);
      }
    } catch {
      // Keep current jobs list if fetch fails
    }
  }, [rawApiFetch]);

  const setJobsList = useCallback((nextJobs: Job[]) => {
    setJobs(nextJobs);
  }, []);

  // Listen for passed skill test broadcasts and tab focus returns across partitioned contexts
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SKILL_TEST_CHANNEL_NAME);
      channel.onmessage = (event) => {
        const msg = event.data as {
          type?: string;
          skill?: string;
          passed?: boolean;
          user?: UserProfile;
        };
        if (msg?.type === 'SKILL_TEST_COMPLETED' && msg.passed && msg.user) {
          setCurrentUser(msg.user);
          showNotification(`Skill verified! "${msg.skill}" has been added to your profile.`, 'success');
        }
      };
    }

    let lastSyncAt = 0;
    const syncOnReturn = async () => {
      if (initialRoute.current.view === 'skill-test') return;
      if (!sessionActiveRef.current || !authTokenRef.current) return;
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastSyncAt < 1500) return;
      lastSyncAt = now;
      try {
        const { res, data } = await rawApiFetch('/api/auth/me');
        if (res.ok && data?.user) {
          setCurrentUser(data.user);
        }
      } catch {
        // Ignore transient sync errors
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void syncOnReturn();
      }
    };

    window.addEventListener('focus', syncOnReturn);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      channel?.close();
      window.removeEventListener('focus', syncOnReturn);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [rawApiFetch, showNotification]);

  // Bootstrap existing candidate session & jobs list from Express backend
  useEffect(() => {
    let active = true;

    const bootstrapSession = async () => {
      try {
        const jobsPromise = rawApiFetch('/api/jobs');
        const mePromise = apiFetch('/api/auth/me');

        const [jobsRes, meRes] = await Promise.all([jobsPromise, mePromise]);
        if (active && jobsRes.res.ok && Array.isArray(jobsRes.data.jobs)) {
          setJobs(jobsRes.data.jobs);
        }

        if (!active) return;
        if (!meRes.res.ok) {
          setAuthHydrated(true);
          return;
        }
        const data = meRes.data;

        if (data.user) {
          applyAuthenticatedSession(data);
          if (!hasUserNavigatedRef.current && initialRoute.current.view !== 'skill-test') {
            setActiveViewState('home');
          }
          setAuthHydrated(true);
          return;
        }

        authTokenRef.current = null;
        setSessionToken(null);
        try {
          window.localStorage.removeItem(SESSION_TOKEN_STORAGE_KEY);
        } catch {
          // Ignore storage removal errors
        }

        if (data.sessionExpired && initialRoute.current.view !== 'skill-test') {
          showNotification('Your previous 30-minute session expired. Please sign in again.', 'info');
          setAuthMode('login');
          setActiveViewState('auth');
        }
      } catch {
        // Ignore transient network failures during initial mount
      } finally {
        if (active) {
          setAuthHydrated(true);
        }
      }
    };

    bootstrapSession();
    return () => {
      active = false;
    };
  }, [apiFetch, applyAuthenticatedSession, rawApiFetch, showNotification]);

  // 30-minute session timer anchored to server sessionExpiresAt
  useEffect(() => {
    if (!currentUser || !sessionExpiresAt) {
      setRemainingSeconds(0);
      return;
    }

    const syncCountdown = () => {
      const secs = computeRemainingSeconds(sessionExpiresAt);
      setRemainingSeconds(secs);

      if (secs > SESSION_CRITICAL_SECONDS && secs <= SESSION_WARNING_SECONDS && !warnedTwoMinRef.current) {
        warnedTwoMinRef.current = true;
        showNotification('Only 2 minutes remaining in your login session.', 'info');
      }

      if (secs > 0 && secs <= SESSION_CRITICAL_SECONDS && !warnedOneMinRef.current) {
        warnedOneMinRef.current = true;
        showNotification('Final minute: your session will auto-logout in under 60 seconds.', 'error');
      }

      if (secs <= 0 && !expiringRef.current) {
        expiringRef.current = true;
        void logoutUser('expired');
      }
    };

    syncCountdown();
    const intervalId = window.setInterval(syncCountdown, 1000);
    return () => window.clearInterval(intervalId);
  }, [currentUser, sessionExpiresAt, logoutUser, showNotification]);

  const updateFilters = (partial: Partial<JobFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  const toggleCompareJob = useCallback(
    (jobId: string) => {
      setCompareJobIds((prev) => {
        if (prev.includes(jobId)) {
          return prev.filter((id) => id !== jobId);
        }
        if (prev.length >= 3) {
          showNotification('You can compare up to 3 jobs side-by-side at once.', 'info');
          return prev;
        }
        return [...prev, jobId];
      });
    },
    [showNotification]
  );

  const clearCompareJobs = useCallback(() => {
    setCompareJobIds([]);
    setCompareModalOpen(false);
  }, []);

  const toggleSaveJob = async (jobId: string) => {
    if (!currentUser) {
      showNotification('Please sign in or create an account to save jobs.', 'info');
      openAuthPage('login');
      return;
    }

    try {
      const { res, data } = await apiFetch(`/api/saved-jobs/${encodeURIComponent(jobId)}`, {
        method: 'PUT',
      });
      if (!res.ok) {
        showNotification(data.error || 'Unable to update saved jobs.', 'error');
        return;
      }
      setSavedJobIds(Array.isArray(data.savedJobIds) ? data.savedJobIds : []);
      if (data.saved) {
        showNotification('Job saved to your dashboard.', 'success');
      } else {
        showNotification('Job removed from saved list.', 'info');
      }
    } catch {
      showNotification('Network error updating saved job.', 'error');
    }
  };

  const isJobSaved = (jobId: string) => savedJobIds.includes(jobId);

  const submitApplication = async (
    job: Job,
    details: { name: string; phone: string; note: string; expectedSalary: string }
  ): Promise<boolean> => {
    if (!currentUser) {
      showNotification('Please sign in or create an account to apply.', 'info');
      openAuthPage('login');
      return false;
    }

    try {
      const { res, data } = await apiFetch('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          applicantName: details.name,
          applicantPhone: details.phone,
          coverNote: details.note,
          expectedSalary: details.expectedSalary,
        }),
      });

      if (!res.ok) {
        showNotification(data.error || 'Could not submit application.', res.status === 409 ? 'info' : 'error');
        return false;
      }

      if (Array.isArray(data.applications)) {
        setApplications(data.applications);
      }
      showNotification(`Application submitted successfully to ${job.company}!`, 'success');
      return true;
    } catch {
      showNotification('Network error while submitting application.', 'error');
      return false;
    }
  };

  const withdrawApplication = async (appId: string) => {
    if (!currentUser) return;
    try {
      const { res, data } = await apiFetch(`/api/applications/${encodeURIComponent(appId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        showNotification(data.error || 'Unable to withdraw application.', 'error');
        return;
      }
      if (Array.isArray(data.applications)) {
        setApplications(data.applications);
      }
      showNotification('Application withdrawn.', 'info');
    } catch {
      showNotification('Network error withdrawing application.', 'error');
    }
  };

  const startSkillTest = useCallback(
    async (skill: string): Promise<StartSkillTestResponse> => {
      try {
        const { res, data } = await apiFetch('/api/skill-tests/start', {
          method: 'POST',
          body: JSON.stringify({ skill }),
        });
        if (!res.ok) {
          return { ok: false, error: data.error || 'Unable to start skill test.' };
        }
        return { ok: true, attempt: data as SkillTestAttemptStart };
      } catch {
        return { ok: false, error: 'Network error starting skill test.' };
      }
    },
    [apiFetch]
  );

  const submitSkillTest = useCallback(
    async (
      attemptId: string,
      answers: Record<string, number>,
      violationReason: SkillTestViolationReason | null = null
    ): Promise<SubmitSkillTestResponse> => {
      try {
        const { res, data } = await apiFetch(`/api/skill-tests/${encodeURIComponent(attemptId)}/submit`, {
          method: 'POST',
          body: JSON.stringify({ answers, violationReason }),
        });
        if (!res.ok) {
          return { ok: false, error: data.error || 'Unable to submit skill test.' };
        }
        const result = data as SkillTestSubmitResult;
        if (result.user) {
          setCurrentUser(result.user);
        }
        if (result.passed && result.skillAdded && typeof BroadcastChannel !== 'undefined') {
          const channel = new BroadcastChannel(SKILL_TEST_CHANNEL_NAME);
          channel.postMessage({
            type: 'SKILL_TEST_COMPLETED',
            skill: result.skill,
            passed: true,
            user: result.user,
          });
          channel.close();
        }
        return { ok: true, result };
      } catch {
        return { ok: false, error: 'Network error submitting skill test.' };
      }
    },
    [apiFetch]
  );

  const removeSkillFromProfile = async (skill: string) => {
    if (!currentUser) return;
    try {
      const { res, data } = await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({ skills: currentUser.skills.filter((s) => s !== skill) }),
      });
      if (!res.ok) {
        showNotification(data.error || 'Failed to remove skill.', 'error');
        return;
      }
      setCurrentUser(data.user);
      showNotification(`Removed "${skill}" from profile.`, 'info');
    } catch {
      showNotification('Network error removing skill.', 'error');
    }
  };

  const updateTargetRole = async (role: string) => {
    if (!currentUser) return;
    try {
      const { res, data } = await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({ targetRole: role }),
      });
      if (!res.ok) {
        showNotification(data.error || 'Failed to update target role.', 'error');
        return;
      }
      setCurrentUser(data.user);
      showNotification(`Target career role updated to ${role}.`, 'success');
    } catch {
      showNotification('Network error updating target role.', 'error');
    }
  };

  const loginUser = async (
    identifier: string,
    password: string,
    captcha?: { captchaId: string; captchaAnswer: string }
  ): Promise<AuthActionResult> => {
    try {
      const { res, data } = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier,
          password,
          captchaId: captcha?.captchaId,
          captchaAnswer: captcha?.captchaAnswer,
        }),
      });

      if (!res.ok || !data.user) {
        return { ok: false, error: data.error || 'Invalid email/mobile number or password.' };
      }

      applyAuthenticatedSession(data);
      showNotification(`Welcome back, ${data.user.name}! 30-minute session started.`, 'success');
      if (activeView !== 'skill-test') {
        setActiveView('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while signing in. Please try again.' };
    }
  };

  const signupUser = async (
    profileData: Partial<UserProfile> & {
      password: string;
      captchaId?: string;
      captchaAnswer?: string;
    }
  ): Promise<AuthActionResult> => {
    try {
      const { res, data } = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: profileData.name?.trim() || '',
          email: profileData.email?.trim() || '',
          phone: profileData.phone?.trim() || '',
          password: profileData.password,
          state: profileData.state?.trim() || '',
          district: profileData.district?.trim() || '',
          education: profileData.education || 'B.Tech Computer Science / IT',
          targetRole: profileData.targetRole || 'Junior Web Developer',
          resumeFileName: profileData.resumeFileName,
          resumeFileSize: profileData.resumeFileSize,
          captchaId: profileData.captchaId,
          captchaAnswer: profileData.captchaAnswer,
        }),
      });

      if (!res.ok || !data.user) {
        return { ok: false, error: data.error || 'Unable to create account.' };
      }

      applyAuthenticatedSession(data);
      showNotification(`Account created & saved! Take skill tests on Dashboard to verify skills.`, 'success');
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while creating account. Please try again.' };
    }
  };

  const updateUserResume = async (fileName: string, fileSize: string) => {
    if (!currentUser) return;
    try {
      const { res, data } = await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          resumeUploaded: true,
          resumeFileName: fileName,
          resumeFileSize: fileSize,
        }),
      });
      if (!res.ok) {
        showNotification(data.error || 'Failed to update resume.', 'error');
        return;
      }
      setCurrentUser(data.user);
      showNotification(`Resume "${fileName}" saved to your profile.`, 'success');
    } catch {
      showNotification('Network error updating resume.', 'error');
    }
  };

  return (
    <JobContext.Provider
      value={{
        jobs,
        currentUser,
        authHydrated,
        sessionToken,
        sessionExpiresAt,
        remainingSeconds,
        savedJobIds,
        applications,
        filters,
        activeView,
        dashboardTab,
        authMode,
        skillTestTarget,
        selectedJob,
        applyJobModal,
        compareJobIds,
        compareModalOpen,
        commandPaletteOpen,
        notification,
        setActiveView,
        setDashboardTab,
        setAuthMode,
        openAuthPage,
        refreshJobs,
        setJobsList,
        setSelectedJob,
        setApplyJobModal,
        toggleCompareJob,
        clearCompareJobs,
        setCompareModalOpen,
        setCommandPaletteOpen,
        updateFilters,
        resetFilters,
        toggleSaveJob,
        isJobSaved,
        submitApplication,
        withdrawApplication,
        startSkillTest,
        submitSkillTest,
        removeSkillFromProfile,
        updateTargetRole,
        loginUser,
        signupUser,
        updateUserResume,
        logoutUser,
        showNotification,
      }}
    >
      {children}
    </JobContext.Provider>
  );
};

export const useJobContext = () => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobContext must be used within a JobProvider');
  }
  return context;
};
