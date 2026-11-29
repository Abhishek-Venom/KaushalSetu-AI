import React, { useState, useEffect, useRef } from 'react';
import { useJobContext } from '../context/JobContext';
import { validateResumeFile, formatFileSize } from '../utils/validation';
import { calculateSkillMatch } from '../utils/skillMatcher';
import { buildCoverNoteTemplate, type CoverNoteTone } from '../utils/careerInsights';
import { buildSkillTestTabUrl } from '../data/skillTestCatalog';
import { generateAiCoverNote } from '../utils/aiClient';
import {
  X,
  Send,
  FileCheck,
  Phone,
  Mail,
  User,
  IndianRupee,
  CheckCircle2,
  MapPin,
  Briefcase,
  Sparkles,
  Clock,
  ExternalLink,
  ShieldCheck,
  Wand2,
} from 'lucide-react';

const AVAILABILITY_OPTIONS = ['Immediately', 'Within 15 Days', 'After Semester Exams'] as const;
const WORK_PREFERENCE_OPTIONS = ['Ready to Relocate', 'Home District / Hybrid', 'Remote Preferred'] as const;

export const ApplyJobModal: React.FC = () => {
  const {
    applyJobModal,
    setApplyJobModal,
    currentUser,
    sessionToken,
    submitApplication,
    updateUserResume,
    setActiveView,
    setDashboardTab,
  } = useJobContext();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [expectedSalary, setExpectedSalary] = useState('');
  const [availability, setAvailability] = useState<(typeof AVAILABILITY_OPTIONS)[number]>('Immediately');
  const [workPreference, setWorkPreference] =
    useState<(typeof WORK_PREFERENCE_OPTIONS)[number]>('Ready to Relocate');
  const [note, setNote] = useState('');
  const [resumeName, setResumeName] = useState(currentUser?.resumeFileName || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiPitchLoading, setAiPitchLoading] = useState(false);
  const [aiPitchError, setAiPitchError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const resumeInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (applyJobModal) {
      setName(currentUser?.name || '');
      setPhone(currentUser?.phone || '');
      setEmail(currentUser?.email || '');
      setResumeName(currentUser?.resumeFileName || '');
      setExpectedSalary('');
      setAvailability('Immediately');
      setWorkPreference(applyJobModal.workMode === 'Remote' ? 'Remote Preferred' : 'Ready to Relocate');
      setNote('');
      setErrorMsg('');
      setAiPitchError('');
      setSubmittedSuccess(false);
    }
  }, [applyJobModal, currentUser]);

  if (!applyJobModal) return null;

  const matchResult = currentUser
    ? calculateSkillMatch(currentUser.skills, applyJobModal.requiredSkills, applyJobModal.preferredSkills)
    : null;

  const applyPitchPreset = (tone: CoverNoteTone) => {
    setAiPitchError('');
    setNote(
      buildCoverNoteTemplate(applyJobModal, currentUser, tone, {
        availability,
        workPreference,
      })
    );
  };

  const handleAiTailorPitch = async () => {
    setAiPitchLoading(true);
    setAiPitchError('');
    const res = await generateAiCoverNote({
      candidateName: name || currentUser?.name,
      state: currentUser?.state,
      district: currentUser?.district,
      education: currentUser?.education,
      verifiedSkills: currentUser?.skills || [],
      availability,
      workPreference,
      jobTitle: applyJobModal.title,
      company: applyJobModal.company,
      requiredSkills: applyJobModal.requiredSkills,
    });
    setAiPitchLoading(false);
    if (!res.ok || !res.data?.coverNote) {
      setAiPitchError(res.error || 'Could not generate AI pitch right now.');
      return;
    }
    setNote(res.data.coverNote);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 8) {
      setErrorMsg('Please enter a valid mobile number for recruiter SMS updates.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const formattedMeta = `[Availability: ${availability} · Preference: ${workPreference}]`;
    const finalNote = note.trim() ? `${note.trim()} ${formattedMeta}` : formattedMeta;

    const success = await submitApplication(applyJobModal, {
      name,
      phone,
      note: finalNote,
      expectedSalary: expectedSalary || applyJobModal.salary,
    });

    setIsSubmitting(false);
    if (success) {
      setSubmittedSuccess(true);
    }
  };

  const handleClose = () => {
    setApplyJobModal(null);
    setSubmittedSuccess(false);
  };

  const referenceCode = `KS-APP-${applyJobModal.id.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase()}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="bg-white w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative my-6 animate-in fade-in duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        data-testid="apply-job-modal"
      >
        {/* Top Modal Header */}
        <div className="bg-[#0B2620] text-white px-6 py-4 flex items-center justify-between gap-4 border-b border-[#1A433A] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm border border-white/15"
              style={{ backgroundColor: applyJobModal.logoBgColor || '#134E4A' }}
            >
              {applyJobModal.companyLogoText}
            </div>
            <div className="min-w-0">
              <h2 id="apply-modal-title" className="text-base sm:text-lg font-extrabold text-white truncate">
                Fast-Track Application — {applyJobModal.company}
              </h2>
              <p className="text-xs text-amber-300 truncate">{applyJobModal.title}</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-lg bg-[#143D34] text-[#CBE3DC] hover:text-white hover:bg-[#1B4E43] shrink-0"
            aria-label="Close application modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {submittedSuccess ? (
            <div className="p-7 sm:p-10 text-center space-y-6 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                  Ref: {referenceCode}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-3">
                  Application Delivered to {applyJobModal.company}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1.5">
                  Your verified skills, availability ({availability}), and contact profile have been sent directly to the hiring team.
                </p>
              </div>

              {/* Next-Steps Hiring Pipeline */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left">
                <div className="text-xs font-bold text-slate-800 mb-3">What happens next</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  {[
                    { step: '01', label: 'Submitted', active: true },
                    { step: '02', label: 'HR Screening', active: false },
                    { step: '03', label: 'Shortlist Call', active: false },
                    { step: '04', label: 'Final Offer', active: false },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className={`p-2.5 rounded-lg border ${
                        item.active
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      <span className="font-mono text-[10px] block">{item.step}</span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => {
                    handleClose();
                    setDashboardTab('applications');
                    setActiveView('dashboard');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  data-testid="track-application-dashboard-btn"
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow"
                >
                  Track Application in Dashboard
                </button>
                <button
                  onClick={handleClose}
                  className="px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl"
                >
                  Continue Browsing Jobs
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Summary & Skill Compatibility Column */}
              <aside className="lg:col-span-5 bg-[#F6F8F7] border-b lg:border-b-0 lg:border-r border-slate-200 p-5 sm:p-6 space-y-5 text-xs">
                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Role Snapshot
                  </div>
                  <div className="space-y-2 text-slate-700">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <IndianRupee className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="font-mono tabular-nums">{applyJobModal.salary}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        {applyJobModal.location} · {applyJobModal.workMode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        {applyJobModal.jobType} · {applyJobModal.vacancies} Vacancies
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live Skill Match Diagnostic */}
                {matchResult && currentUser && (
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Skill Match Readiness</span>
                      </span>
                      <span
                        className={`font-mono font-bold tabular-nums text-sm ${
                          matchResult.score >= 70
                            ? 'text-emerald-800'
                            : matchResult.score >= 40
                            ? 'text-amber-700'
                            : 'text-slate-700'
                        }`}
                      >
                        {matchResult.score}%
                      </span>
                    </div>

                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          matchResult.score >= 70
                            ? 'bg-emerald-600'
                            : matchResult.score >= 40
                            ? 'bg-amber-500'
                            : 'bg-slate-400'
                        }`}
                        style={{ width: `${matchResult.score}%` }}
                      />
                    </div>

                    {matchResult.matchedSkills.length > 0 && (
                      <div>
                        <span className="text-[11px] font-semibold text-emerald-800 block mb-1">
                          Verified Matches ({matchResult.matchedSkills.length})
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {matchResult.matchedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px]"
                            >
                              ✓ {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {matchResult.missingSkills.length > 0 && (
                      <div>
                        <span className="text-[11px] font-semibold text-amber-800 block mb-1">
                          Boost Score via Test ({matchResult.missingSkills.length} missing)
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {matchResult.missingSkills.map((skill) => (
                            <a
                              key={skill}
                              href={buildSkillTestTabUrl(skill, sessionToken)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] inline-flex items-center gap-1"
                            >
                              <span>{skill}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Candidate Guarantees */}
                <div className="bg-[#0B2620] text-white rounded-xl p-4 space-y-2 border border-[#1E5045]">
                  <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Zero-Fee Direct Application</span>
                  </div>
                  <p className="text-[11px] text-[#CBE3DC] leading-relaxed">
                    Your application goes directly to verified recruiters at {applyJobModal.company}. Typical HR response window is 3–5 working days.
                  </p>
                </div>
              </aside>

              {/* Right Interactive Application Form */}
              <form onSubmit={handleSubmit} className="lg:col-span-7 p-5 sm:p-6 space-y-4 text-xs">
                {errorMsg && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs" role="alert">
                    {errorMsg}
                  </div>
                )}

                {/* Candidate Name & Expected Salary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Candidate Full Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Anjali Sharma"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Expected Salary / Stipend
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={expectedSalary}
                        onChange={(e) => setExpectedSalary(e.target.value)}
                        placeholder={applyJobModal.salary}
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Mobile Number (SMS/WhatsApp) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98350 41234"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="candidate@gmail.com"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Joining Availability */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Earliest Joining Availability</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAvailability(opt)}
                        className={`cursor-option option-interactive py-2 px-2 rounded-lg border text-[11px] font-semibold transition-colors ${
                          availability === opt
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-emerald-400'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location / Relocation Preference */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Location &amp; Relocation Readiness
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {WORK_PREFERENCE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setWorkPreference(opt)}
                        className={`cursor-option option-interactive py-2 px-2 rounded-lg border text-[11px] font-semibold transition-colors ${
                          workPreference === opt
                            ? 'bg-[#0B2620] border-[#0B2620] text-amber-300'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-emerald-400'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Attached Resume */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Attached Resume</label>
                  <input
                    ref={resumeInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="sr-only"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const check = validateResumeFile(file);
                      if (!check.valid) {
                        setErrorMsg(check.error || 'Invalid resume file.');
                        return;
                      }
                      setErrorMsg('');
                      setResumeName(file.name);
                      await updateUserResume(file.name, formatFileSize(file.size));
                    }}
                  />
                  <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 text-xs truncate">
                          {resumeName || 'Profile Summary (Upload PDF/DOC optional)'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Synced with {currentUser?.skills.length || 0} test-verified skills
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => resumeInputRef.current?.click()}
                      className="text-xs text-emerald-800 font-semibold hover:underline shrink-0"
                    >
                      {resumeName ? 'Change' : 'Upload File'}
                    </button>
                  </div>
                </div>

                {/* Cover Note with 1-Click Pitch Presets */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="font-semibold text-slate-700">
                      Message to Recruiter (Optional)
                    </label>
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[10px] text-slate-500 inline-flex items-center gap-1 mr-1">
                        <Wand2 className="w-3 h-3 text-emerald-700" />
                        Quick fill:
                      </span>
                      {(
                        [
                          { id: 'concise', label: 'Concise' },
                          { id: 'skills-first', label: 'Skills-First' },
                          { id: 'rural-initiative', label: 'Rural Drive' },
                        ] as const
                      ).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPitchPreset(preset.id)}
                          data-testid={`pitch-preset-${preset.id}`}
                          className="cursor-option px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-semibold transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={aiPitchLoading}
                        onClick={() => void handleAiTailorPitch()}
                        data-testid="ai-tailor-pitch-btn"
                        className="cursor-ai px-2.5 py-0.5 rounded bg-[#0B2620] hover:bg-[#133D33] text-amber-300 border border-[#23594D] text-[10px] font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-60"
                      >
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        <span>{aiPitchLoading ? 'Drafting...' : 'AI Tailor Pitch'}</span>
                      </button>
                    </div>
                  </div>
                  {aiPitchError && (
                    <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 mb-2" role="alert">
                      {aiPitchError}
                    </p>
                  )}
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Highlight your district, technical projects, or click AI Tailor Pitch / Quick fill above..."
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none resize-none"
                  />
                </div>

                {/* Submit & Cancel */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500 hidden sm:inline">
                    Ready to submit · Free application
                  </span>
                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2 border border-slate-300 rounded-xl font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      data-testid="submit-application-btn"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-colors shadow-md flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Submitting...' : 'Submit Application'}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
