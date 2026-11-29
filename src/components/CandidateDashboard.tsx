import React, { useState, useRef } from 'react';
import { useJobContext } from '../context/JobContext';
import { calculateSkillGap, rankJobsByMatch, ROLE_SKILL_REQUIREMENTS } from '../utils/skillMatcher';
import { validateResumeFile, formatFileSize } from '../utils/validation';
import { SKILL_TEST_CATALOG, buildSkillTestTabUrl } from '../data/skillTestCatalog';
import {
  calculateProfileStrength,
  getNextHighImpactSkill,
  APPLICATION_PIPELINE_STEPS,
  getApplicationStageIndex,
} from '../utils/careerInsights';
import { generateAiBridgeRoadmap, type BridgeRoadmapResponse } from '../utils/aiClient';
import { JobCard } from './JobCard';
import {
  User,
  Sparkles,
  BookOpen,
  Bookmark,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Trash2,
  MapPin,
  GraduationCap,
  ChevronRight,
  Phone,
  Mail,
  Upload,
  Clock,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Award,
} from 'lucide-react';
import { formatSessionCountdown, getSessionTimerUrgency } from '../utils/sessionTimer';

export const CandidateDashboard: React.FC = () => {
  const {
    currentUser,
    sessionToken,
    remainingSeconds,
    jobs,
    savedJobIds,
    applications,
    dashboardTab: activeTab,
    setDashboardTab: setActiveTab,
    withdrawApplication,
    removeSkillFromProfile,
    updateTargetRole,
    updateUserResume,
    openAuthPage,
    setActiveView,
    showNotification,
  } = useJobContext();

  const [selectedTestSkill, setSelectedTestSkill] = useState<string>(SKILL_TEST_CATALOG[0].name);
  const [aiRoadmap, setAiRoadmap] = useState<BridgeRoadmapResponse | null>(null);
  const [aiRoadmapLoading, setAiRoadmapLoading] = useState(false);
  const [aiRoadmapError, setAiRoadmapError] = useState('');
  const dashboardResumeInputRef = useRef<HTMLInputElement | null>(null);
  const timerUrgency = getSessionTimerUrgency(remainingSeconds);

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-2xl border border-indigo-200 text-center max-w-md shadow-sm">
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center mx-auto mb-4">
            <User className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Sign in to Candidate Dashboard</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Sign in with your registered account or create a new profile to view personalized skill-to-job recommendations, measure skill gaps, and track applications.
          </p>
          <button
            onClick={() => openAuthPage('login')}
            className="btn-sheen w-full py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs rounded-xl transition-colors shadow"
          >
            Sign In or Create Account
          </button>
        </div>
      </div>
    );
  }

  // Calculate skill gap analysis for user's target role
  const skillGap = calculateSkillGap(currentUser.skills, currentUser.targetRole);

  // Ranked jobs & career insights
  const rankedJobs = rankJobsByMatch(jobs, currentUser.skills);
  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id));
  const profileStrength = calculateProfileStrength(currentUser, applications.length);
  const nextHighImpactSkill = getNextHighImpactSkill(currentUser.skills, jobs);

  const availableTestSkills = SKILL_TEST_CATALOG.map((item) => item.name).filter(
    (s) => !currentUser.skills.some((u) => u.trim().toLowerCase() === s.toLowerCase())
  );
  const effectiveSelectedTestSkill = availableTestSkills.includes(selectedTestSkill)
    ? selectedTestSkill
    : availableTestSkills[0] || '';

  return (
    <div className="min-h-screen pb-10">
      {/* Midnight Indigo Dashboard Header Banner */}
      <section className="relative bg-gradient-to-br from-[#191847] via-[#252366] to-[#312E81] text-white py-6 px-4 sm:px-6 lg:px-8 border-b border-[#3D3B94] overflow-hidden mb-6">
        <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-indigo-200">
            <button onClick={() => setActiveView('home')} className="hover:underline">
              KaushalSetu AI
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold">Candidate Dashboard</span>
          </div>
          <span className="text-xs text-indigo-200 font-medium">
            {currentUser.district}, {currentUser.state} · {currentUser.targetRole}
          </span>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Profile Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* User Meta */}
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#191847] text-indigo-200 font-extrabold text-2xl flex items-center justify-center shrink-0 shadow-sm border border-[#3D3B94]">
                {currentUser.name.charAt(0)}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    {currentUser.name}
                  </h1>
                  <span className="text-xs bg-emerald-50 text-emerald-900 px-2.5 py-0.5 rounded-full font-medium border border-emerald-200">
                    Verified Rural Talent
                  </span>
                  {remainingSeconds > 0 && (
                    <span
                      data-testid="dashboard-session-timer"
                      data-timer-state={timerUrgency}
                      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full font-medium font-mono tabular-nums border ${
                        timerUrgency === 'critical'
                          ? 'animate-red-blink bg-red-600 text-white border-red-300'
                          : timerUrgency === 'warning'
                          ? 'bg-red-600 text-white border-red-400'
                          : 'bg-amber-50 text-amber-900 border-amber-200'
                      }`}
                      title="Active login sessions automatically log out after 30 minutes"
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>Session timer: {formatSessionCountdown(remainingSeconds)}</span>
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                    {currentUser.education} ({currentUser.passingYear})
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {currentUser.district}, {currentUser.state}
                  </span>
                  <span className="text-slate-500">{currentUser.college}</span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                  {currentUser.phone && (
                    <span className="flex items-center gap-1 font-mono tabular-nums text-slate-700">
                      <Phone className="w-3.5 h-3.5 text-emerald-700" />
                      {currentUser.phone}
                    </span>
                  )}
                  {currentUser.email && (
                    <span className="flex items-center gap-1 text-slate-700">
                      <Mail className="w-3.5 h-3.5 text-emerald-700" />
                      {currentUser.email}
                    </span>
                  )}
                  <input
                    ref={dashboardResumeInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const res = validateResumeFile(file);
                      if (!res.valid) {
                        showNotification(res.error || 'Invalid resume file.', 'error');
                        return;
                      }
                      updateUserResume(file.name, formatFileSize(file.size));
                    }}
                  />
                  <span className="flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5 text-emerald-700" />
                    {currentUser.resumeUploaded && currentUser.resumeFileName ? (
                      <span className="text-slate-800 font-medium">
                        {currentUser.resumeFileName}
                        {currentUser.resumeFileSize ? ` (${currentUser.resumeFileSize})` : ''}
                      </span>
                    ) : (
                      <span className="text-amber-700">No resume uploaded</span>
                    )}
                    <button
                      type="button"
                      onClick={() => dashboardResumeInputRef.current?.click()}
                      className="text-emerald-800 hover:underline font-semibold inline-flex items-center gap-0.5 ml-1"
                    >
                      <Upload className="w-3 h-3" />
                      {currentUser.resumeUploaded ? 'Update' : 'Upload Resume'}
                    </button>
                  </span>
                </div>
              </div>
            </div>

            {/* Target Role Selector */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 max-w-sm w-full">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Target Career Pathway
              </label>
              <select
                value={currentUser.targetRole}
                onChange={(e) => updateTargetRole(e.target.value)}
                className="w-full text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg p-2 focus:border-emerald-700 outline-none"
                aria-label="Target Career Pathway"
              >
                {Object.keys(ROLE_SKILL_REQUIREMENTS).map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-slate-400 block mt-1">
                Recommendation engine tailors skill gaps to this role.
              </span>
            </div>
          </div>

          {/* User Skills Manager (Test-Verified Only) */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div>
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>My Test-Verified Skills ({currentUser.skills.length})</span>
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Skills can only be added after passing a proctored online test (opens in a new tab). Switching tabs auto-submits the test.
                </span>
              </div>

              {/* Launch Online Skill Test in New Tab */}
              {availableTestSkills.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Select skill to verify via online test"
                    value={effectiveSelectedTestSkill}
                    onChange={(e) => setSelectedTestSkill(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none text-slate-800"
                  >
                    {availableTestSkills.map((skillName) => (
                      <option key={skillName} value={skillName}>
                        {skillName}
                      </option>
                    ))}
                  </select>
                  <a
                    href={buildSkillTestTabUrl(effectiveSelectedTestSkill, sessionToken)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="launch-selected-skill-test"
                    className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap"
                  >
                    <span>Take Skill Test</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Current Verified Skills Tags */}
            {currentUser.skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 items-center">
                {currentUser.skills.map((skill) => (
                  <span
                    key={skill}
                    data-testid={`verified-skill-${skill}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkillFromProfile(skill)}
                      className="text-emerald-700/70 hover:text-rose-600 font-bold ml-1"
                      title={`Remove ${skill}`}
                      aria-label={`Remove skill ${skill}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <div
                data-testid="empty-verified-skills"
                className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs"
              >
                No verified skills yet. Choose any skill and pass its proctored online test in a new tab to add it to your profile.
              </div>
            )}

            {/* Quick Launch Skill Tests */}
            {availableTestSkills.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                <span className="font-medium text-slate-600">Take online test to add:</span>
                {availableTestSkills.slice(0, 6).map((skillOption) => (
                  <a
                    key={skillOption}
                    href={buildSkillTestTabUrl(skillOption, sessionToken)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md border border-emerald-200 transition-colors inline-flex items-center gap-1 font-medium"
                  >
                    <span>{skillOption}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Profile Strength & High-Impact Next Skill Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Profile Strength Meter (Naukri / LinkedIn inspired) */}
          <div
            data-testid="profile-strength-card"
            className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-700" />
                  <h2 className="text-sm font-bold text-slate-900">Candidate Profile Strength</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {profileStrength.tierLabel}
                  </span>
                  <span
                    data-testid="profile-strength-score"
                    className="text-base font-extrabold text-slate-900 font-mono tabular-nums"
                  >
                    {profileStrength.score}%
                  </span>
                </div>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-gradient-to-r from-emerald-600 to-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${profileStrength.score}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {profileStrength.milestones.map((item) => (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                      item.completed
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          item.completed ? 'text-emerald-700' : 'text-slate-300'
                        }`}
                      />
                      <span className="truncate font-medium">{item.label}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">
                      +{item.points}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {!currentUser.resumeUploaded && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Boost recruiter response rate by uploading your CV.</span>
                <button
                  type="button"
                  onClick={() => dashboardResumeInputRef.current?.click()}
                  className="text-emerald-800 hover:underline font-bold"
                >
                  Upload Resume (+20%) →
                </button>
              </div>
            )}
          </div>

          {/* Next High-Impact Skill Recommendation */}
          <div
            data-testid="high-impact-skill-card"
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-amber-600" />
                <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                  High-Impact Skill Unlock
                </span>
              </div>

              {nextHighImpactSkill ? (
                <>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Pass <span className="text-emerald-800">{nextHighImpactSkill.skill}</span> Test
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Adding <span className="font-semibold text-slate-900">{nextHighImpactSkill.skill}</span> immediately increases your match score across{' '}
                    <span className="font-mono font-bold text-emerald-800">
                      {nextHighImpactSkill.unlocksJobsCount}
                    </span>{' '}
                    active openings on KaushalSetu AI.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      10 Questions · 10 Mins
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      60% Passing Score
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-base font-extrabold text-slate-900">
                    All Catalog Skills Verified!
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    You have verified every skill needed across our current openings. Start applying directly with your verified profile!
                  </p>
                </>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              {nextHighImpactSkill ? (
                <a
                  href={buildSkillTestTabUrl(nextHighImpactSkill.skill, sessionToken)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="high-impact-skill-link"
                  className="w-full py-2.5 px-4 bg-[#0B2620] hover:bg-[#10352D] text-amber-300 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Start {nextHighImpactSkill.skill} Test in New Tab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveView('jobs')}
                  className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Browse All Openings →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* AI Skill-Gap Analysis Card */}
        <div className="bg-gradient-to-br from-[#0B2620] via-[#10352D] to-[#144238] text-white rounded-2xl p-6 shadow-md border border-[#1D4E43]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#1E5045]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[11px] font-semibold mb-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>AI Skill-Gap Diagnostic</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Skill Readiness for: <span className="text-amber-400">{skillGap.targetRole}</span>
              </h2>
              <p className="text-xs text-[#CBE3DC] mt-0.5">
                Comparing your active profile against standard entry-level industry expectations.
              </p>
            </div>

            {/* Radial / Progress Score */}
            <div className="flex items-center gap-4 bg-[#11352D] px-5 py-3 rounded-xl border border-[#1E5045]">
              <div className="text-right">
                <div className="text-2xl font-extrabold text-amber-400 font-mono tabular-nums">
                  {skillGap.matchScore}%
                </div>
                <div className="text-[10px] text-[#A8CBC2] font-medium">Readiness Index</div>
              </div>
              <div className="w-20 bg-[#1D4E43] h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${skillGap.matchScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Acquired vs Missing Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            {/* Acquired Skills */}
            <div className="bg-[#0F322A]/85 p-4 rounded-xl border border-[#1E5045]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Acquired Competencies ({skillGap.acquiredSkills.length})
                </span>
                <span className="text-[10px] text-[#A8CBC2]">Validated</span>
              </div>
              {skillGap.acquiredSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {skillGap.acquiredSkills.map((s) => (
                    <span
                      key={s}
                      className="text-xs px-2.5 py-1 bg-[#11352D] text-emerald-200 border border-emerald-500/30 rounded-lg"
                    >
                      ✓ {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#A8CBC2] italic">No skills matched yet. Add skills to your profile.</p>
              )}
            </div>

            {/* Missing Skills */}
            <div className="bg-[#0F322A]/85 p-4 rounded-xl border border-[#1E5045]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  Identified Gaps to Bridge ({skillGap.missingSkills.length})
                </span>
                <span className="text-[10px] text-[#A8CBC2]">Pass test in new tab to add</span>
              </div>
              {skillGap.missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {skillGap.missingSkills.map((s) => (
                    <a
                      key={s}
                      href={buildSkillTestTabUrl(s, sessionToken)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open proctored ${s} test in a new tab`}
                      className="text-xs px-2.5 py-1 bg-amber-400/10 hover:bg-amber-400/20 text-amber-200 border border-amber-400/30 rounded-lg inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{s}</span>
                      <span className="text-[10px] font-bold text-amber-300 inline-flex items-center gap-0.5">
                        Test <ExternalLink className="w-3 h-3" />
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-300 font-medium">All target skills acquired! You are fully qualified.</p>
              )}
            </div>
          </div>

          {/* Recommended Free Govt & Open Courses */}
          {skillGap.recommendedCourses.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#1E5045]">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white">
                  Recommended Free Skill Bridge Modules (Govt & Open Source)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {skillGap.recommendedCourses.map((course, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#11352D] border border-[#1E5045] hover:border-amber-400 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-amber-300 mb-1">
                        <span>{course.provider}</span>
                        <span className="font-mono">{course.duration}</span>
                      </div>
                      <div className="text-xs font-bold text-white line-clamp-1">{course.title}</div>
                      <div className="text-[11px] text-[#A8CBC2] mt-1">Focus Skill: {course.skill}</div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#1E5045] flex items-center justify-between text-[11px]">
                      <span className="text-emerald-300 font-semibold">100% Free</span>
                      <span className="text-amber-300 hover:text-white font-medium flex items-center gap-1 cursor-pointer">
                        {course.linkText}
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live AI 2-Week Bridge Project & Action Roadmap */}
          <div className="mt-5 pt-4 border-t border-[#1E5045] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gemini AI 2-Week Bridge Project Generator</span>
                </div>
                <p className="text-[11px] text-[#CBE3DC] mt-0.5">
                  Generate a custom hands-on mini-project plan to close your missing skills for {skillGap.targetRole}.
                </p>
              </div>
              <button
                type="button"
                data-testid="ai-dashboard-roadmap-btn"
                disabled={aiRoadmapLoading}
                onClick={async () => {
                  setAiRoadmapLoading(true);
                  setAiRoadmapError('');
                  const res = await generateAiBridgeRoadmap({
                    targetRole: skillGap.targetRole,
                    acquiredSkills: skillGap.acquiredSkills,
                    missingSkills: skillGap.missingSkills,
                    state: currentUser.state,
                    district: currentUser.district,
                  });
                  setAiRoadmapLoading(false);
                  if (!res.ok || !res.data) {
                    setAiRoadmapError(res.error || 'Unable to generate AI roadmap.');
                    return;
                  }
                  setAiRoadmap(res.data);
                }}
                className="btn-sheen cursor-ai px-4 py-2 bg-amber-400 hover:bg-amber-300 text-[#0B2620] text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow disabled:opacity-60 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiRoadmapLoading ? 'Generating Roadmap...' : 'Generate AI Project Plan'}</span>
              </button>
            </div>

            {aiRoadmapError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-400/40 text-rose-200 text-xs" role="alert">
                {aiRoadmapError}
              </div>
            )}

            {aiRoadmap && (
              <div
                data-testid="ai-dashboard-roadmap-result"
                className="bg-[#0B2620]/90 border border-amber-400/40 rounded-xl p-4 space-y-3 text-xs"
              >
                <div className="font-extrabold text-amber-300 text-sm">{aiRoadmap.projectTitle}</div>
                <p className="text-[#D5E9E3] leading-relaxed">{aiRoadmap.projectBrief}</p>
                {aiRoadmap.weeklyPlan.length > 0 && (
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {aiRoadmap.weeklyPlan.map((step, idx) => (
                      <li key={idx} className="bg-[#11352D] border border-[#1E5045] rounded-lg p-2.5 text-[#CBE3DC]">
                        <span className="font-mono font-bold text-amber-300 mr-1.5">Step {idx + 1}:</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                )}
                {aiRoadmap.interviewTip && (
                  <div className="text-[11px] text-emerald-300 pt-1">
                    <strong>Interview Tip:</strong> {aiRoadmap.interviewTip}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tabbed Navigation: Recommended vs Saved vs Applications */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="border-b border-slate-200 px-6 pt-3 flex gap-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('recommended')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'recommended'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Recommended Jobs For You ({rankedJobs.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('saved')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'saved'
                  ? 'border-emerald-700 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved Jobs ({savedJobs.length})</span>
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
              <span>Application Status ({applications.length})</span>
            </button>
          </div>

          <div className="p-6">
            {/* Tab 1: Recommended Jobs */}
            {activeTab === 'recommended' && (
              <div className="space-y-4">
                <div className="text-xs text-slate-500 flex items-center justify-between">
                  <span>Sorted by highest skill match percentage with {currentUser.name}&apos;s profile.</span>
                  <button
                    onClick={() => setActiveView('jobs')}
                    className="text-emerald-800 hover:underline font-semibold"
                  >
                    View All {jobs.length} Openings →
                  </button>
                </div>

                <div className="space-y-4">
                  {rankedJobs.slice(0, 6).map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Saved Jobs */}
            {activeTab === 'saved' && (
              <div className="space-y-4">
                {savedJobs.length > 0 ? (
                  <div className="space-y-4">
                    {savedJobs.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <Bookmark className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-medium">No saved jobs yet.</p>
                    <p className="text-[11px] text-slate-400 mt-1 mb-4">
                      Bookmark jobs from the search list to review or apply to them later.
                    </p>
                    <button
                      onClick={() => setActiveView('jobs')}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors"
                    >
                      Browse Openings
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Applications Status */}
            {activeTab === 'applications' && (
              <div className="space-y-4">
                {applications.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {applications.map((app) => {
                      const stageIdx = getApplicationStageIndex(app.status);
                      return (
                        <div
                          key={app.id}
                          data-testid={`application-row-${app.id}`}
                          className="py-5 first:pt-0 last:pb-0 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h4 className="text-sm font-bold text-slate-900">{app.jobTitle}</h4>
                                <span
                                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                    app.status === 'Interview Shortlisted'
                                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                                      : app.status === 'Under Review'
                                      ? 'bg-sky-50 text-sky-900 border-sky-200'
                                      : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                  }`}
                                >
                                  {app.status}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">
                                  Ref: {app.id.toUpperCase()}
                                </span>
                              </div>

                              <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="font-semibold text-slate-800">{app.company}</span>
                                <span>·</span>
                                <span>Applied: {app.appliedDate}</span>
                                <span>·</span>
                                <span>Candidate: {app.applicantName}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <button
                                onClick={() => withdrawApplication(app.id)}
                                className="text-xs text-slate-400 hover:text-rose-600 transition-colors flex items-center gap-1"
                                title="Withdraw application"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Withdraw</span>
                              </button>
                            </div>
                          </div>

                          {/* 4-Stage Application Pipeline Stepper */}
                          <div
                            data-testid={`application-pipeline-${app.id}`}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-3"
                          >
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {APPLICATION_PIPELINE_STEPS.map((step, idx) => {
                                const done = idx <= stageIdx;
                                const isCurrent = idx === stageIdx;
                                return (
                                  <div key={step} className="flex items-center gap-2">
                                    <span
                                      className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                        done
                                          ? 'bg-emerald-700 text-white'
                                          : 'bg-white border border-slate-300 text-slate-400'
                                      }`}
                                    >
                                      {done ? '✓' : idx + 1}
                                    </span>
                                    <span
                                      className={`text-[11px] truncate ${
                                        isCurrent
                                          ? 'font-bold text-emerald-900'
                                          : done
                                          ? 'font-medium text-slate-700'
                                          : 'text-slate-400'
                                      }`}
                                    >
                                      {step}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {app.coverNote && (
                            <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                              &quot;{app.coverNote}&quot;
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <FileCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-medium">You haven&apos;t submitted any job applications yet.</p>
                    <p className="text-[11px] text-slate-400 mt-1 mb-4">
                      Browse recommended roles and click &quot;Apply Now&quot; to begin your application tracking.
                    </p>
                    <button
                      onClick={() => setActiveView('jobs')}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors"
                    >
                      Find Jobs to Apply
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
