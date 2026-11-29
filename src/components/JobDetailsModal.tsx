import React from 'react';
import { useJobContext } from '../context/JobContext';
import { calculateSkillMatch } from '../utils/skillMatcher';
import { buildSkillTestTabUrl } from '../data/skillTestCatalog';
import {
  X,
  Building2,
  MapPin,
  Briefcase,
  IndianRupee,
  Bookmark,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Check,
  Calendar,
  Users,
  Award,
  ExternalLink,
} from 'lucide-react';

export const JobDetailsModal: React.FC = () => {
  const {
    selectedJob,
    setSelectedJob,
    setApplyJobModal,
    currentUser,
    sessionToken,
    toggleSaveJob,
    isJobSaved,
    applications,
  } = useJobContext();

  if (!selectedJob) return null;

  const saved = isJobSaved(selectedJob.id);
  const alreadyApplied = applications.some((app) => app.jobId === selectedJob.id);

  const matchResult = currentUser
    ? calculateSkillMatch(currentUser.skills, selectedJob.requiredSkills, selectedJob.preferredSkills)
    : null;

  const matchScore = matchResult ? matchResult.score : null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative my-8 animate-in fade-in duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-modal-title"
      >
        {/* Modal Top Header */}
        <div className="bg-[#0B2620] text-white p-6 relative">
          <button
            onClick={() => setSelectedJob(null)}
            className="absolute top-5 right-5 p-2 rounded-lg bg-[#143D34] text-[#CBE3DC] hover:text-white hover:bg-[#1B4E43] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4 pr-10">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-sm"
              style={{ backgroundColor: selectedJob.logoBgColor || '#0B2620' }}
            >
              {selectedJob.companyLogoText}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="job-modal-title" className="text-xl sm:text-2xl font-extrabold text-white">
                  {selectedJob.title}
                </h2>
                {selectedJob.isRuralFriendly && (
                  <span className="text-xs font-semibold text-emerald-200 bg-[#11352D] px-2.5 py-0.5 rounded border border-[#23594D]">
                    Rural Fresher Friendly
                  </span>
                )}
              </div>

              <div className="text-sm text-amber-300 font-medium flex items-center gap-2 mt-1">
                <span>{selectedJob.company}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#CBE3DC]">{selectedJob.category}</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#11352D] p-3 rounded-xl border border-[#1E5045]">
            <div>
              <span className="text-[#A8CBC2] block text-[11px]">Salary / Stipend</span>
              <span className="font-bold text-white font-mono tabular-nums">{selectedJob.salary}</span>
            </div>
            <div>
              <span className="text-[#A8CBC2] block text-[11px]">Experience</span>
              <span className="font-semibold text-white">{selectedJob.experienceLevel}</span>
            </div>
            <div>
              <span className="text-[#A8CBC2] block text-[11px]">Location</span>
              <span className="font-semibold text-white">{selectedJob.location}</span>
            </div>
            <div>
              <span className="text-[#A8CBC2] block text-[11px]">Work Mode</span>
              <span className="font-semibold text-amber-300">{selectedJob.workMode}</span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* AI Skill Match & Gap Analysis Card */}
          {matchResult && currentUser && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-bold text-slate-900">
                    AI Skill Compatibility Score for {currentUser.name}
                  </span>
                </div>
                <span
                  className={`text-sm font-bold font-mono tabular-nums px-2.5 py-0.5 rounded-lg border ${
                    matchResult.score >= 70
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : matchResult.score >= 40
                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {matchResult.score}% Match
                </span>
              </div>

              {/* Matched vs Missing breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mt-3">
                {/* Acquired Skills */}
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="font-semibold text-emerald-800 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Skills You Possess ({matchResult.matchedSkills.length})</span>
                  </div>
                  {matchResult.matchedSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {matchResult.matchedSkills.map((s) => (
                        <span key={s} className="bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded text-[11px]">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 italic text-[11px]">None yet matched from profile</p>
                  )}
                </div>

                {/* Missing Skills */}
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="font-semibold text-amber-800 flex items-center gap-1.5 mb-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Skills to Bridge ({matchResult.missingSkills.length})</span>
                  </div>
                  {matchResult.missingSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {matchResult.missingSkills.map((s) => (
                        <a
                          key={s}
                          href={buildSkillTestTabUrl(s, sessionToken)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open proctored skill test in new tab to verify & add"
                          className="bg-amber-50 hover:bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[11px] inline-flex items-center gap-1 border border-amber-200 transition-colors"
                        >
                          <span>{s}</span>
                          <span className="text-amber-800 font-bold inline-flex items-center gap-0.5 ml-0.5">
                            Test <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-emerald-700 font-medium text-[11px]">Full skill match achieved!</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Job Overview */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">Role Overview</h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{selectedJob.description}</p>
          </div>

          {/* Key Responsibilities */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">Key Responsibilities</h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc list-inside">
              {selectedJob.responsibilities.map((resp, i) => (
                <li key={i} className="leading-relaxed">
                  {resp}
                </li>
              ))}
            </ul>
          </div>

          {/* Eligibility & Education */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs sm:text-sm">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
              Eligibility & Academic Criteria
            </h3>
            <p className="text-slate-800 font-medium">{selectedJob.education}</p>
            <div className="mt-2 text-slate-500 text-xs flex items-center gap-3">
              <span>{selectedJob.vacancies} Available Vacancies</span>
              <span>·</span>
              <span>Posted {selectedJob.postedDaysAgo} days ago</span>
            </div>
          </div>

          {/* Perks & Benefits */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">Perks & Candidate Support</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {selectedJob.perks.map((perk, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50/60 border border-emerald-100 text-slate-800">
                  <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* About Company */}
          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-bold text-slate-900 mb-1">About {selectedJob.company}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{selectedJob.aboutCompany}</p>
          </div>
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => toggleSaveJob(selectedJob.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-colors ${
              saved
                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-emerald-700' : ''}`} />
            <span>{saved ? 'Saved in Dashboard' : 'Save for Later'}</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedJob(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Close
            </button>

            {alreadyApplied ? (
              <span className="px-5 py-2.5 bg-emerald-100 text-emerald-900 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                Application Submitted
              </span>
            ) : (
              <button
                onClick={() => {
                  const jobToApply = selectedJob;
                  setSelectedJob(null);
                  setApplyJobModal(jobToApply);
                }}
                className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition-colors shadow-md flex items-center gap-2"
              >
                <span>Apply for this Job</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
