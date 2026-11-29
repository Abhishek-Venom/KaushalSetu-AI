import React from 'react';
import { useJobContext } from '../context/JobContext';
import { calculateSkillMatch } from '../utils/skillMatcher';
import {
  X,
  Scale,
  MapPin,
  IndianRupee,
  Briefcase,
  CheckCircle2,
  Send,
  Trash2,
  GraduationCap,
} from 'lucide-react';

export const JobCompareModal: React.FC = () => {
  const {
    jobs,
    compareJobIds,
    compareModalOpen,
    setCompareModalOpen,
    toggleCompareJob,
    clearCompareJobs,
    currentUser,
    applications,
    setApplyJobModal,
    setSelectedJob,
  } = useJobContext();

  if (!compareModalOpen || compareJobIds.length === 0) return null;

  const selectedJobs = compareJobIds
    .map((id) => jobs.find((j) => j.id === id))
    .filter((j): j is NonNullable<typeof j> => Boolean(j));

  if (selectedJobs.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-modal-title"
        data-testid="job-compare-modal"
      >
        {/* Header */}
        <div className="bg-[#0B2620] text-white px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#143D34] text-amber-400 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 id="compare-modal-title" className="text-base sm:text-lg font-extrabold text-white">
                Side-by-Side Job Comparison ({selectedJobs.length} / 3)
              </h2>
              <p className="text-[11px] text-[#CBE3DC]">
                Compare salary, work mode, verified skill compatibility, and eligibility before applying.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearCompareJobs}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-200 hover:bg-rose-950/50 border border-[#23594D] inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
            <button
              type="button"
              onClick={() => setCompareModalOpen(false)}
              className="p-2 rounded-lg bg-[#143D34] text-[#CBE3DC] hover:text-white hover:bg-[#1B4E43]"
              aria-label="Close comparison"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="overflow-auto flex-1 p-5 sm:p-6">
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns: `repeat(${selectedJobs.length}, minmax(240px, 1fr))`,
            }}
          >
            {selectedJobs.map((job) => {
              const match = currentUser
                ? calculateSkillMatch(currentUser.skills, job.requiredSkills, job.preferredSkills)
                : null;
              const applied = applications.some((a) => a.jobId === job.id);

              return (
                <div
                  key={job.id}
                  className="border border-slate-200 rounded-xl bg-slate-50/70 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Card Header */}
                    <div className="p-4 bg-white border-b border-slate-200 relative">
                      <button
                        type="button"
                        onClick={() => toggleCompareJob(job.id)}
                        className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 p-1 rounded"
                        aria-label={`Remove ${job.title} from comparison`}
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div
                        className="w-10 h-10 rounded-lg text-white font-bold text-xs flex items-center justify-center mb-2.5"
                        style={{ backgroundColor: job.logoBgColor || '#0B2620' }}
                      >
                        {job.companyLogoText}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 pr-6 leading-snug">{job.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5 font-medium">{job.company}</p>
                    </div>

                    {/* Structured Rows */}
                    <div className="divide-y divide-slate-200 text-xs">
                      <div className="p-3.5 bg-white/80">
                        <span className="text-[11px] text-slate-500 block">Salary / Stipend</span>
                        <span className="font-bold text-slate-900 font-mono tabular-nums inline-flex items-center gap-1 mt-0.5">
                          <IndianRupee className="w-3.5 h-3.5 text-emerald-700" />
                          {job.salary}
                        </span>
                      </div>

                      {match !== null && (
                        <div className="p-3.5">
                          <span className="text-[11px] text-slate-500 block">Your AI Skill Match</span>
                          <div className="mt-1 flex items-center gap-2">
                            <span
                              className={`font-mono font-bold tabular-nums text-sm ${
                                match.score >= 70
                                  ? 'text-emerald-800'
                                  : match.score >= 40
                                  ? 'text-amber-700'
                                  : 'text-slate-700'
                              }`}
                            >
                              {match.score}%
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full bg-emerald-600 rounded-full"
                                style={{ width: `${match.score}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="p-3.5 bg-white/80">
                        <span className="text-[11px] text-slate-500 block">Location &amp; Mode</span>
                        <span className="text-slate-800 font-medium inline-flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {job.location} · {job.workMode}
                        </span>
                      </div>

                      <div className="p-3.5">
                        <span className="text-[11px] text-slate-500 block">Role Type &amp; Vacancies</span>
                        <span className="text-slate-800 font-medium inline-flex items-center gap-1 mt-0.5">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {job.jobType} · <span className="font-mono tabular-nums">{job.vacancies}</span> Openings
                        </span>
                      </div>

                      <div className="p-3.5 bg-white/80">
                        <span className="text-[11px] text-slate-500 block">Eligibility</span>
                        <span className="text-slate-700 inline-flex items-start gap-1 mt-0.5">
                          <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{job.education}</span>
                        </span>
                      </div>

                      <div className="p-3.5">
                        <span className="text-[11px] text-slate-500 block mb-1.5">Required Skills</span>
                        <div className="flex flex-wrap gap-1">
                          {job.requiredSkills.map((skill) => {
                            const has = match?.matchedSkills.includes(skill);
                            return (
                              <span
                                key={skill}
                                className={`text-[11px] px-2 py-0.5 rounded ${
                                  has
                                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium'
                                    : 'bg-white text-slate-700 border border-slate-200'
                                }`}
                              >
                                {has ? '✓ ' : ''}
                                {skill}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom CTA */}
                  <div className="p-3.5 bg-white border-t border-slate-200 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCompareModalOpen(false);
                        setSelectedJob(job);
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                    >
                      Details
                    </button>

                    {applied ? (
                      <span className="flex-1 py-2 px-3 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold text-center inline-flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setCompareModalOpen(false);
                          setApplyJobModal(job);
                        }}
                        className="flex-1 py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Apply Now
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
