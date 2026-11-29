import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useJobContext } from '../context/JobContext';
import { BrandLogo } from './BrandLogo';
import type {
  SkillTestAttemptStart,
  SkillTestSubmitResult,
  SkillTestViolationReason,
} from '../types';
import { formatSessionCountdown } from '../utils/sessionTimer';
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  Send,
  Lock,
  EyeOff,
  Award,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';

export const SkillTestTabView: React.FC = () => {
  const {
    currentUser,
    authHydrated,
    skillTestTarget,
    startSkillTest,
    submitSkillTest,
    openAuthPage,
    setActiveView,
  } = useJobContext();

  const [phase, setPhase] = useState<'ready' | 'active' | 'submitting' | 'result'>('ready');
  const [attempt, setAttempt] = useState<SkillTestAttemptStart | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [testRemainingSec, setTestRemainingSec] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [securityBanner, setSecurityBanner] = useState<string>('');
  const [result, setResult] = useState<SkillTestSubmitResult | null>(null);

  const answersRef = useRef<Record<string, number>>({});
  const attemptRef = useRef<SkillTestAttemptStart | null>(null);
  const submittedOnceRef = useRef<boolean>(false);
  const autoStartedRef = useRef<boolean>(false);

  answersRef.current = answers;
  attemptRef.current = attempt;

  const skillName = skillTestTarget || 'React';
  const alreadyVerified = Boolean(
    currentUser?.skills.some((s) => s.trim().toLowerCase() === skillName.toLowerCase())
  );

  const executeSubmit = useCallback(
    async (violationReason: SkillTestViolationReason | null = null) => {
      if (submittedOnceRef.current || !attemptRef.current) return;
      submittedOnceRef.current = true;
      setPhase('submitting');

      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }

      const res = await submitSkillTest(
        attemptRef.current.attemptId,
        answersRef.current,
        violationReason
      );

      if (!res.ok || !res.result) {
        setErrorMsg(res.error || 'Could not submit skill test.');
        setPhase('ready');
        submittedOnceRef.current = false;
        return;
      }

      setResult(res.result);
      setPhase('result');
    },
    [submitSkillTest]
  );

  const handleStartTest = useCallback(async () => {
    setErrorMsg('');
    setSecurityBanner('');
    submittedOnceRef.current = false;
    setAnswers({});
    setResult(null);

    const res = await startSkillTest(skillName);
    if (!res.ok || !res.attempt) {
      setErrorMsg(res.error || 'Unable to start skill test.');
      return;
    }

    // Request fullscreen safely where browser permits before activating proctor blur listener
    if (document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {});
    }

    setAttempt(res.attempt);
    setTestRemainingSec(res.attempt.durationSeconds);
    setPhase('active');
  }, [skillName, startSkillTest]);

  // Auto-start test immediately after clicking a skill when candidate session is active
  useEffect(() => {
    if (!authHydrated || !currentUser || alreadyVerified || phase !== 'ready') return;
    if (autoStartedRef.current) return;
    autoStartedRef.current = true;
    void handleStartTest();
  }, [authHydrated, currentUser, alreadyVerified, phase, handleStartTest]);

  // Countdown timer during active exam
  useEffect(() => {
    if (phase !== 'active' || !attempt) return;

    const tick = () => {
      const diff = Math.max(0, Math.ceil((attempt.expiresAt - Date.now()) / 1000));
      setTestRemainingSec(diff);
      if (diff <= 0 && !submittedOnceRef.current) {
        void executeSubmit('timeout');
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [phase, attempt, executeSubmit]);

  // Strict Anti-Cheat Proctoring: Tab Switch, Window/Browser Blur, Copy/Paste & Context Menu Prevention
  useEffect(() => {
    if (phase !== 'active') return;

    const armedAt = Date.now() + 900;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        void executeSubmit('tab_switch');
      }
    };

    const handleWindowBlur = () => {
      if (Date.now() < armedAt) return;
      void executeSubmit('window_blur');
    };

    const blockClipboardAndMenu = (e: Event) => {
      e.preventDefault();
      setSecurityBanner(
        'Anti-cheat protection: Right-click, copy, cut, and paste are disabled during the online skill test.'
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 'i', 'j', 'p'].includes(key))
      ) {
        e.preventDefault();
        setSecurityBanner(
          'Anti-cheat protection: Keyboard shortcuts and developer tools are blocked during the exam.'
        );
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('contextmenu', blockClipboardAndMenu);
    document.addEventListener('copy', blockClipboardAndMenu);
    document.addEventListener('cut', blockClipboardAndMenu);
    document.addEventListener('paste', blockClipboardAndMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('contextmenu', blockClipboardAndMenu);
      document.removeEventListener('copy', blockClipboardAndMenu);
      document.removeEventListener('cut', blockClipboardAndMenu);
      document.removeEventListener('paste', blockClipboardAndMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [phase, executeSubmit]);

  const handleCloseOrReturn = () => {
    if (window.opener) {
      window.close();
    }
    window.history.replaceState({}, '', '/');
    setActiveView('dashboard');
  };

  if (!authHydrated) {
    return (
      <main className="min-h-screen bg-[#F6F8F7] flex items-center justify-center p-6">
        <div className="bg-white max-w-md w-full rounded-2xl border border-slate-200 shadow-lg p-7 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0B2620] text-amber-400 flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">Starting {skillName} Assessment</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Verifying your active session and loading your 10 proctored questions...
          </p>
        </div>
      </main>
    );
  }

  if (!currentUser) {
    return (
      <main className="min-h-screen bg-[#F6F8F7] flex items-center justify-center p-6">
        <div className="bg-white max-w-md w-full rounded-2xl border border-slate-200 shadow-lg p-7 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0B2620] text-amber-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Sign In Required for Skill Test</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            You must be signed into your KaushalSetu AI candidate account to take the proctored test for{' '}
            <strong>{skillName}</strong>.
          </p>
          <button
            type="button"
            onClick={() => {
              window.history.replaceState({}, '', '/');
              openAuthPage('login');
            }}
            className="cursor-option w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl"
          >
            Go to Candidate Sign In
          </button>
        </div>
      </main>
    );
  }

  const answeredCount = attempt
    ? attempt.questions.filter((q) => typeof answers[q.id] === 'number').length
    : 0;

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex flex-col select-none">
      {/* Proctored Exam Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0B2620] text-white border-b border-[#1A433A] shadow-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size="sm" />
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight truncate">
                KaushalSetu <span className="text-amber-400">Online Skill Exam</span>
              </div>
              <div className="text-[11px] text-[#A8CBC2] truncate">
                Candidate: {currentUser.name} · Skill: <span className="text-amber-300 font-semibold">{skillName}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {phase === 'active' && (
              <>
                <span
                  data-testid="proctor-status-badge"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Anti-Cheat Active · Do Not Switch Tabs</span>
                </span>
                <div
                  data-testid="skill-test-timer"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono font-bold text-xs tabular-nums ${
                    testRemainingSec <= 60
                      ? 'animate-red-blink bg-red-600 border-red-300 text-white'
                      : 'bg-[#12372F] border-[#23594D] text-amber-300'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatSessionCountdown(testRemainingSec)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        {errorMsg && (
          <div
            role="alert"
            className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Phase 1: Proctored Instructions */}
        {phase === 'ready' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-[#0B2620] to-[#133D33] text-white p-6 sm:p-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-semibold mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Skill Assessment Tab</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Skill Assessment: <span className="text-amber-400">{skillName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#CBE3DC] mt-2">
                Pass this proctored online test (minimum 60% score) to verify and permanently add{' '}
                <strong>{skillName}</strong> to your KaushalSetu AI candidate profile.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {alreadyVerified ? (
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    <span>This skill is already verified on your profile!</span>
                  </div>
                  <p className="text-xs text-emerald-800">
                    You have already passed the assessment for <strong>{skillName}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseOrReturn}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to Candidate Dashboard</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-slate-500 font-medium">Questions</div>
                      <div className="text-lg font-extrabold text-slate-900 mt-0.5 font-mono">10 MCQs</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-slate-500 font-medium">Time Limit</div>
                      <div className="text-lg font-extrabold text-slate-900 mt-0.5 font-mono">10:00 Mins</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-slate-500 font-medium">Passing Score</div>
                      <div className="text-lg font-extrabold text-emerald-800 mt-0.5 font-mono">60% (6/10)</div>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                    <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
                      <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>Strict Anti-Cheating &amp; Auto-Submit Rules</span>
                    </div>
                    <ul className="text-xs text-rose-900/90 space-y-1.5 list-disc list-inside leading-relaxed">
                      <li>
                        <strong>Do NOT switch tabs or minimize/swap your browser window:</strong> Any tab change or focus loss immediately triggers <strong>automatic test submission</strong> and disqualifies the attempt.
                      </li>
                      <li>
                        <strong>Copy, paste, and right-click are disabled</strong> throughout the active assessment.
                      </li>
                      <li>
                        <strong>Test-Only Skill Verification:</strong> Your skill is added to your profile <strong>only</strong> after passing with 60% or higher and zero cheating violations.
                      </li>
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleCloseOrReturn}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                    >
                      Cancel &amp; Return
                    </button>
                    <button
                      type="button"
                      data-testid="start-skill-test-btn"
                      onClick={handleStartTest}
                      className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-md flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start Proctored Test Now</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Phase 2: Active Proctored Exam */}
        {(phase === 'active' || phase === 'submitting') && attempt && (
          <div className="space-y-5">
            {securityBanner && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-semibold flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{securityBanner}</span>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  {attempt.skill} Competency Test
                </h2>
                <p className="text-xs text-slate-500">
                  Answered {answeredCount} of {attempt.totalQuestions} questions · Pass mark: {attempt.passScorePercent}%
                </p>
              </div>
              <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
                Warning: Switching tab/browser auto-submits immediately
              </div>
            </div>

            <div className="space-y-4">
              {attempt.questions.map((q, qIdx) => {
                const selectedOpt = answers[q.id];
                return (
                  <div
                    key={q.id}
                    data-testid={`question-card-${qIdx}`}
                    className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[#0B2620] text-amber-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        Q{qIdx + 1}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug pt-0.5">{q.prompt}</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 pl-0 sm:pl-10">
                      {q.options.map((opt, oIdx) => {
                        const isChecked = selectedOpt === oIdx;
                        return (
                          <label
                            key={oIdx}
                            className={`cursor-option option-interactive flex items-center gap-3 p-3.5 rounded-xl border text-xs sm:text-sm ${
                              isChecked
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold shadow-xs'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50/40 hover:border-emerald-400'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              value={oIdx}
                              checked={isChecked}
                              disabled={phase === 'submitting'}
                              onChange={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: oIdx,
                                }))
                              }
                              className="accent-emerald-700 w-4 h-4 shrink-0"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="text-xs text-slate-600">
                Completed <strong>{answeredCount}</strong> / {attempt.totalQuestions} questions.
              </div>
              <button
                type="button"
                data-testid="submit-skill-test-btn"
                disabled={phase === 'submitting'}
                onClick={() => void executeSubmit(null)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{phase === 'submitting' ? 'Grading & Saving...' : 'Submit Final Answers'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Phase 3: Test Result */}
        {phase === 'result' && result && (
          <div
            data-testid="skill-test-result"
            data-passed={String(result.passed)}
            data-disqualified={String(result.disqualified)}
            className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden"
          >
            <div
              className={`p-6 sm:p-8 text-white ${
                result.passed
                  ? 'bg-gradient-to-r from-[#0B2620] to-emerald-800'
                  : 'bg-gradient-to-r from-rose-950 to-rose-800'
              }`}
            >
              <div className="flex items-center gap-3">
                {result.passed ? (
                  <Award className="w-10 h-10 text-amber-400 shrink-0" />
                ) : (
                  <XCircle className="w-10 h-10 text-rose-200 shrink-0" />
                )}
                <div>
                  <h1 className="text-2xl font-extrabold">
                    {result.disqualified
                      ? 'Auto-Submitted: Tab or Browser Switch Detected'
                      : result.passed
                      ? `Passed! "${result.skill}" Verified`
                      : `Did Not Pass "${result.skill}" Assessment`}
                  </h1>
                  <p className="text-xs sm:text-sm text-white/90 mt-1">
                    {result.disqualified
                      ? `Anti-cheat monitor detected a ${
                          result.violationReason === 'tab_switch' ? 'browser tab swap' : 'window/browser focus swap'
                        } and automatically submitted your test.`
                      : result.passed
                      ? `${result.skill} has been permanently added to your KaushalSetu AI verified skill profile.`
                      : `Minimum 60% score (${Math.ceil(result.totalQuestions * 0.6)} out of ${result.totalQuestions} correct answers) is required to add this skill.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Score Achieved</div>
                  <div className="text-xl font-extrabold text-slate-900 font-mono mt-0.5">
                    {result.correctCount} / {result.totalQuestions} ({result.scorePercent}%)
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Proctoring Status</div>
                  <div
                    className={`text-sm font-bold mt-1 ${
                      result.disqualified ? 'text-rose-700' : 'text-emerald-800'
                    }`}
                  >
                    {result.disqualified ? 'Disqualified (Cheating / Swap)' : 'Clean Attempt'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Profile Skill Update</div>
                  <div
                    className={`text-sm font-bold mt-1 ${
                      result.skillAdded ? 'text-emerald-800' : 'text-rose-700'
                    }`}
                  >
                    {result.skillAdded ? `✓ Added "${result.skill}"` : `Not Added to Profile`}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                {!result.passed && (
                  <button
                    type="button"
                    onClick={() => setPhase('ready')}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B2620] text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retake Assessment</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCloseOrReturn}
                  className="ml-auto px-5 py-2.5 rounded-xl bg-[#0B2620] hover:bg-[#133D33] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Close Tab &amp; Return to Dashboard</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
