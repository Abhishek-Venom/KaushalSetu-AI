import React from 'react';
import { Job } from '../types';
import { useJobContext } from '../context/JobContext';
import { calculateSkillMatch } from '../utils/skillMatcher';
import { handleSpotlightMove } from '../utils/hoverSpotlight';
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Bookmark,
  Sparkles,
  CheckCircle2,
  Building2,
  Scale,
} from 'lucide-react';

interface JobCardProps {
  job: Job;
  isSelectedInSplit?: boolean;
  onSelectForSplit?: (job: Job) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, isSelectedInSplit = false, onSelectForSplit }) => {
  const {
    currentUser,
    setSelectedJob,
    setApplyJobModal,
    toggleSaveJob,
    isJobSaved,
    applications,
    compareJobIds,
    toggleCompareJob,
  } = useJobContext();

  const saved = isJobSaved(job.id);
  const compared = compareJobIds.includes(job.id);
  const alreadyApplied = applications.some((app) => app.jobId === job.id);

  // Calculate live match against current user skills
  const matchResult = currentUser
    ? calculateSkillMatch(currentUser.skills, job.requiredSkills, job.preferredSkills)
    : null;

  const matchScore = matchResult ? matchResult.score : null;

  return (
    <article
      onMouseMove={handleSpotlightMove}
      className={`card-lift hover-spotlight bg-white rounded-xl border p-5 shadow-xs hover:shadow-md transition-all group relative ${
        isSelectedInSplit
          ? 'border-blue-700 ring-1 ring-blue-700'
          : 'border-slate-200 hover:border-blue-500'
      }`}
    >
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {/* Company Avatar & Primary Info */}
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-base shrink-0 shadow-xs group-hover:scale-105 transition-transform"
            style={{ backgroundColor: job.logoBgColor || '#0B2620' }}
            aria-hidden="true"
          >
            {job.companyLogoText}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => (onSelectForSplit ? onSelectForSplit(job) : setSelectedJob(job))}
                className="cursor-inspect text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-800 transition-colors text-left"
              >
                {job.title}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 mt-1">
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                {job.company}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500">{job.category}</span>
              {job.isRuralFriendly && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-800 font-medium">Rural Fresher Friendly</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Match Indicator, Compare & Save */}
        <div className="flex items-center gap-1.5 self-start shrink-0">
          {matchScore !== null && (
            <div
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold font-mono tabular-nums flex items-center gap-1.5 border ${
                matchScore >= 75
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : matchScore >= 40
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
              title={`Based on your profile skills match for ${job.title}`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>{matchScore}% Match</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => toggleCompareJob(job.id)}
            data-testid={`compare-btn-${job.id}`}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
              compared
                ? 'bg-[#0B2620] border-[#0B2620] text-amber-300'
                : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            title={compared ? 'Remove from comparison' : 'Add to side-by-side comparison'}
            aria-label={compared ? `Remove ${job.title} from comparison` : `Compare ${job.title}`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{compared ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleSaveJob(job.id)}
            className={`p-2 rounded-lg border transition-colors ${
              saved
                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                : 'border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
            }`}
            title={saved ? 'Remove from saved jobs' : 'Save job to dashboard'}
            aria-label={saved ? `Unsave ${job.title}` : `Save ${job.title}`}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-emerald-700' : ''}`} />
          </button>
        </div>
      </div>

      {/* 3-Point Meta Line */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">{job.experienceLevel}</span>
        </div>
        <div className="flex items-center gap-1.5 font-medium text-slate-900">
          <IndianRupee className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="font-mono tabular-nums">{job.salary}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">
            {job.location} ({job.workMode})
          </span>
        </div>
      </div>

      {/* Brief Snippet */}
      <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">{job.description}</p>

      {/* Skills breakdown */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-slate-400 font-medium mr-1">Skills:</span>
        {job.requiredSkills.map((skill) => {
          const isMatched = matchResult?.matchedSkills.includes(skill);
          return (
            <span
              key={skill}
              className={`text-[11px] px-2 py-0.5 rounded transition-colors ${
                isMatched
                  ? 'bg-emerald-50 text-emerald-900 font-medium border border-emerald-200'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {isMatched && <span className="mr-1 text-emerald-700 font-bold">✓</span>}
              {skill}
            </span>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="text-slate-500 text-[11px] flex flex-wrap items-center gap-2">
          <span>Posted {job.postedDaysAgo === 1 ? '1 day ago' : `${job.postedDaysAgo} days ago`}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{job.vacancies} Vacancies</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-600">{job.education}</span>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <button
            type="button"
            onClick={() => (onSelectForSplit ? onSelectForSplit(job) : setSelectedJob(job))}
            className="cursor-inspect px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-blue-400 font-medium rounded-lg transition-colors whitespace-nowrap"
          >
            {onSelectForSplit ? 'Preview Role' : 'View Details'}
          </button>

          {alreadyApplied ? (
            <span className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold rounded-lg flex items-center gap-1 text-[11px] whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Applied
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setApplyJobModal(job)}
              data-testid={`apply-btn-${job.id}`}
              className="btn-sheen cursor-option px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg transition-colors shadow-xs whitespace-nowrap"
            >
              Apply Now
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
