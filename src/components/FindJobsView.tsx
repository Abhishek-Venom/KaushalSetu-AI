import React, { useMemo, useState } from 'react';
import { useJobContext } from '../context/JobContext';
import { JobCard } from './JobCard';
import { calculateSkillMatch } from '../utils/skillMatcher';
import { buildSkillTestTabUrl } from '../data/skillTestCatalog';
import { Job } from '../types';
import jobsCampusImg from '../assets/images/jobs_hub_campus_1795983433632.jpg';
import {
  Search,
  MapPin,
  Filter,
  RotateCcw,
  Sparkles,
  SlidersHorizontal,
  ArrowUpDown,
  LayoutList,
  Columns2,
  Scale,
  CheckCircle2,
  Bookmark,
  ExternalLink,
  Check,
  Send,
} from 'lucide-react';

export const FindJobsView: React.FC = () => {
  const {
    jobs,
    filters,
    updateFilters,
    resetFilters,
    currentUser,
    sessionToken,
    compareJobIds,
    setCompareModalOpen,
    clearCompareJobs,
    setApplyJobModal,
    toggleSaveJob,
    isJobSaved,
    applications,
  } = useJobContext();

  const [viewMode, setViewMode] = useState<'list' | 'split'>('list');
  const [splitPreviewJobId, setSplitPreviewJobId] = useState<string | null>(null);

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    for (const j of jobs) {
      if (j.state) set.add(j.state);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [jobs]);

  const filteredAndSortedJobs = useMemo(() => {
    return jobs
      .filter((job) => {
        if (filters.keyword.trim()) {
          const kw = filters.keyword.toLowerCase();
          const matchTitle = job.title.toLowerCase().includes(kw);
          const matchCompany = job.company.toLowerCase().includes(kw);
          const matchSkills = job.requiredSkills.some((s) => s.toLowerCase().includes(kw));
          const matchDesc = job.description.toLowerCase().includes(kw);
          if (!matchTitle && !matchCompany && !matchSkills && !matchDesc) {
            return false;
          }
        }

        if (filters.location.trim()) {
          const loc = filters.location.toLowerCase();
          const matchLoc = job.location.toLowerCase().includes(loc);
          const matchDist = job.district.toLowerCase().includes(loc);
          const matchState = job.state.toLowerCase().includes(loc);
          if (!matchLoc && !matchDist && !matchState) {
            return false;
          }
        }

        if (filters.state && job.state !== filters.state) {
          return false;
        }

        if (filters.category && job.category !== filters.category) {
          return false;
        }

        if (filters.jobType && job.jobType !== filters.jobType) {
          return false;
        }

        if (filters.workMode && job.workMode !== filters.workMode) {
          return false;
        }

        if (filters.minSalary > 0 && job.salaryMinNum < filters.minSalary) {
          return false;
        }

        if (filters.onlyHighMatch && currentUser) {
          const match = calculateSkillMatch(currentUser.skills, job.requiredSkills, job.preferredSkills);
          if (match.score < 60) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'salary-high') {
          return b.salaryMinNum - a.salaryMinNum;
        }
        if (filters.sortBy === 'newest') {
          return a.postedDaysAgo - b.postedDaysAgo;
        }
        if (currentUser) {
          const scoreA = calculateSkillMatch(currentUser.skills, a.requiredSkills, a.preferredSkills).score;
          const scoreB = calculateSkillMatch(currentUser.skills, b.requiredSkills, b.preferredSkills).score;
          if (scoreB !== scoreA) {
            return scoreB - scoreA;
          }
        }
        return a.postedDaysAgo - b.postedDaysAgo;
      });
  }, [jobs, filters, currentUser]);

  const activeSplitJob: Job | null = useMemo(() => {
    if (viewMode !== 'split' || filteredAndSortedJobs.length === 0) return null;
    return (
      filteredAndSortedJobs.find((j) => j.id === splitPreviewJobId) ||
      filteredAndSortedJobs[0]
    );
  }, [viewMode, filteredAndSortedJobs, splitPreviewJobId]);

  const hasActiveFilters =
    Boolean(filters.keyword) ||
    Boolean(filters.location) ||
    Boolean(filters.state) ||
    Boolean(filters.category) ||
    Boolean(filters.jobType) ||
    Boolean(filters.workMode) ||
    filters.minSalary > 0 ||
    filters.onlyHighMatch;

  const activeQuickChip = (() => {
    if (!hasActiveFilters) return 'all';
    if (filters.workMode === 'Remote') return 'remote';
    if (filters.minSalary >= 300000) return 'high-pay';
    if (filters.jobType === 'Internship') return 'internship';
    if (filters.jobType === 'Apprenticeship') return 'apprenticeship';
    if (currentUser && filters.state === currentUser.state) return 'my-state';
    return '';
  })();

  const applyQuickChip = (chip: string) => {
    resetFilters();
    if (chip === 'remote') updateFilters({ workMode: 'Remote' });
    else if (chip === 'high-pay') updateFilters({ minSalary: 300000 });
    else if (chip === 'internship') updateFilters({ jobType: 'Internship' });
    else if (chip === 'apprenticeship') updateFilters({ jobType: 'Apprenticeship' });
    else if (chip === 'my-state' && currentUser?.state) updateFilters({ state: currentUser.state });
  };

  const splitMatchResult =
    activeSplitJob && currentUser
      ? calculateSkillMatch(currentUser.skills, activeSplitJob.requiredSkills, activeSplitJob.preferredSkills)
      : null;
  const splitSaved = activeSplitJob ? isJobSaved(activeSplitJob.id) : false;
  const splitApplied = activeSplitJob
    ? applications.some((a) => a.jobId === activeSplitJob.id)
    : false;

  return (
    <div className="min-h-screen pb-24">
      {/* Maritime Cobalt Page Hero */}
      <section className="relative bg-gradient-to-br from-[#0F1E3A] via-[#162C54] to-[#1D3B6E] text-white py-9 px-4 sm:px-6 lg:px-8 border-b border-[#274B87] overflow-hidden mb-8">
        <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-2 text-xs text-sky-300 font-semibold mb-1.5">
              <span>KaushalSetu AI</span>
              <span aria-hidden="true">/</span>
              <span className="text-white">Find Jobs &amp; Internships</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
              Explore {jobs.length} Verified Fresher Openings &amp; Internships
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/85 mt-1.5 max-w-2xl">
              Filter by State, remote availability, or verified skill match — and compare up to 3 roles side-by-side.
            </p>

            {/* View Mode Toggle: List vs Split Preview */}
            <div className="mt-4 inline-flex items-center gap-1 bg-[#0B172E] p-1 rounded-xl border border-[#274B87]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                data-testid="view-mode-list"
                className={`cursor-option px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewMode === 'list'
                    ? 'bg-sky-400 text-[#0A162B] shadow-xs'
                    : 'text-sky-100 hover:text-white'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" />
                <span>List View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('split')}
                data-testid="view-mode-split"
                className={`cursor-option px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewMode === 'split'
                    ? 'bg-sky-400 text-[#0A162B] shadow-xs'
                    : 'text-sky-100 hover:text-white'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Split Preview</span>
              </button>
            </div>
          </div>

          {/* Documentary Campus Hub Preview */}
          <div className="lg:col-span-4 hidden lg:block">
            <div className="relative h-36 rounded-2xl overflow-hidden border border-[#2A4D87] shadow-xl bg-[#0B172E]">
              <img
                src={jobsCampusImg}
                alt="Young Indian graduates walking through a Tier-2 regional tech park campus"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B172E]/90 via-[#0B172E]/25 to-transparent" />
              <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-white">Regional &amp; Remote Drives</span>
                <span className="font-mono font-bold text-sky-300">{jobs.length} Active</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Quick Discovery Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All Openings (${jobs.length})` },
            { id: 'remote', label: 'Work From Village (Remote)' },
            { id: 'high-pay', label: 'Package ₹3.0 LPA+' },
            { id: 'internship', label: 'Paid Internships' },
            { id: 'apprenticeship', label: 'NAPS Apprenticeships' },
            ...(currentUser?.state ? [{ id: 'my-state', label: `Near Me: ${currentUser.state}` }] : []),
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => applyQuickChip(chip.id)}
              className={`cursor-option option-interactive px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap ${
                activeQuickChip === chip.id
                  ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-800 hover:bg-blue-50/40'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Layout: Sidebar Filters + Main Results (and optional Split Preview Pane) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sidebar Filters */}
          <aside className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-5 shadow-xs lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-blue-700" />
                <span>Filters</span>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs text-blue-700 hover:text-blue-900 font-medium flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset all
                </button>
              )}
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Role, Skill, or Company
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={filters.keyword}
                    onChange={(e) => updateFilters({ keyword: e.target.value })}
                    placeholder="e.g. React, Python, Solar"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  State / Region
                </label>
                <select
                  value={filters.state}
                  onChange={(e) => updateFilters({ state: e.target.value })}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none text-slate-700"
                  aria-label="Filter by State"
                >
                  <option value="">All States &amp; Pan-India</option>
                  {availableStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  District or City
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => updateFilters({ location: e.target.value })}
                    placeholder="e.g. Gaya, Nashik, Remote"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Job Sector
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => updateFilters({ category: e.target.value })}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none text-slate-700"
                >
                  <option value="">All Sectors</option>
                  <option value="IT & Software Development">IT &amp; Software Development</option>
                  <option value="Agri-Tech & Logistics">Agri-Tech &amp; Logistics</option>
                  <option value="Digital Services & E-Governance">Digital Services &amp; E-Governance</option>
                  <option value="Rural Banking & Finance">Rural Banking &amp; Finance</option>
                  <option value="Solar & Renewable Energy">Solar &amp; Renewable Energy</option>
                  <option value="Customer Support & Operations">Customer Support &amp; Operations</option>
                  <option value="Data & Analytics">Data &amp; Analytics</option>
                  <option value="Telecom & Networking">Telecom &amp; Networking</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Employment Type
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'All Types', value: '' },
                    { label: 'Full-time', value: 'Full-time' },
                    { label: 'Internship', value: 'Internship' },
                    { label: 'Apprentice', value: 'Apprenticeship' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => updateFilters({ jobType: item.value })}
                      className={`cursor-option option-interactive py-1.5 px-2 rounded text-center text-xs transition-colors border ${
                        filters.jobType === item.value
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-blue-400'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Work Mode
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Any', value: '' },
                    { label: 'On-site', value: 'On-site' },
                    { label: 'Hybrid', value: 'Hybrid' },
                    { label: 'Remote', value: 'Remote' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => updateFilters({ workMode: item.value })}
                      className={`cursor-option option-interactive py-1.5 px-2 rounded text-xs transition-colors border ${
                        filters.workMode === item.value
                          ? 'bg-blue-50 border-blue-600 text-blue-900 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-blue-400'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Minimum Package (Annualized)
                </label>
                <select
                  value={filters.minSalary}
                  onChange={(e) => updateFilters({ minSalary: Number(e.target.value) })}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:border-emerald-700 focus:bg-white outline-none text-slate-700"
                >
                  <option value={0}>Any Salary / Stipend</option>
                  <option value={180000}>₹1.8 LPA+ / ₹15k+ pm</option>
                  <option value={250000}>₹2.5 LPA+</option>
                  <option value={300000}>₹3.0 LPA+</option>
                </select>
              </div>

              {currentUser && (
                <div className="pt-3 border-t border-slate-200">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.onlyHighMatch}
                      onChange={(e) => updateFilters({ onlyHighMatch: e.target.checked })}
                      className="mt-0.5 rounded accent-emerald-700"
                    />
                    <div>
                      <span className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        Only 60%+ AI Match
                      </span>
                      <span className="text-[11px] text-slate-500 block leading-tight">
                        Filtered against {currentUser.name}&apos;s verified skills
                      </span>
                    </div>
                  </label>
                </div>
              )}
            </div>
          </aside>

          {/* Main Results Area */}
          <main className={`${viewMode === 'split' ? 'lg:col-span-5' : 'lg:col-span-9'} space-y-4`}>
            {/* Controls Bar */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                  {filteredAndSortedJobs.length}
                </span>
                <span className="text-xs text-slate-600">
                  {filteredAndSortedJobs.length === 1 ? 'opening found' : 'openings found'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Sort by:
                </span>
                <select
                  value={filters.sortBy}
                  onChange={(e) =>
                    updateFilters({ sortBy: e.target.value as 'relevance' | 'newest' | 'salary-high' })
                  }
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs font-medium focus:border-emerald-700 outline-none"
                  aria-label="Sort jobs by"
                >
                  <option value="relevance">Best AI Match</option>
                  <option value="newest">Newest First</option>
                  <option value="salary-high">Salary: High to Low</option>
                </select>
              </div>
            </div>

            {/* Active Filters Bar */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Active filters:</span>
                {filters.keyword && (
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    Keyword: &quot;{filters.keyword}&quot;
                    <button
                      type="button"
                      onClick={() => updateFilters({ keyword: '' })}
                      className="hover:text-slate-900 font-bold ml-1"
                      aria-label="Clear keyword filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.state && (
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    State: {filters.state}
                    <button
                      type="button"
                      onClick={() => updateFilters({ state: '' })}
                      className="hover:text-slate-900 font-bold ml-1"
                      aria-label="Clear state filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.location && (
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    Location: &quot;{filters.location}&quot;
                    <button
                      type="button"
                      onClick={() => updateFilters({ location: '' })}
                      className="hover:text-slate-900 font-bold ml-1"
                      aria-label="Clear location filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.category && (
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    Sector: {filters.category}
                    <button
                      type="button"
                      onClick={() => updateFilters({ category: '' })}
                      className="hover:text-slate-900 font-bold ml-1"
                      aria-label="Clear category filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.jobType && (
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    Type: {filters.jobType}
                    <button
                      type="button"
                      onClick={() => updateFilters({ jobType: '' })}
                      className="hover:text-slate-900 font-bold ml-1"
                      aria-label="Clear job type filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.workMode && (
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    Mode: {filters.workMode}
                    <button
                      type="button"
                      onClick={() => updateFilters({ workMode: '' })}
                      className="hover:text-slate-900 font-bold ml-1"
                      aria-label="Clear work mode filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.minSalary > 0 && (
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    Min: ₹{(filters.minSalary / 100000).toFixed(1)} LPA
                    <button
                      type="button"
                      onClick={() => updateFilters({ minSalary: 0 })}
                      className="hover:text-slate-900 font-bold ml-1"
                      aria-label="Clear minimum salary filter"
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.onlyHighMatch && (
                  <span className="bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg flex items-center gap-1 border border-emerald-200">
                    High Match Only
                    <button
                      type="button"
                      onClick={() => updateFilters({ onlyHighMatch: false })}
                      className="hover:text-emerald-950 font-bold ml-1"
                      aria-label="Clear high match filter"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* List of Job Cards */}
            {filteredAndSortedJobs.length > 0 ? (
              <div className="space-y-4">
                {filteredAndSortedJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSelectedInSplit={viewMode === 'split' && activeSplitJob?.id === job.id}
                    onSelectForSplit={viewMode === 'split' ? (j) => setSplitPreviewJobId(j.id) : undefined}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                  <Filter className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">No jobs match your current filters</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                  Try broadening your keyword, removing State/location filters, or resetting criteria to view all {jobs.length} fresher roles.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset all filters
                </button>
              </div>
            )}
          </main>

          {/* Optional Split Preview Panel (LinkedIn / Indeed Style) */}
          {viewMode === 'split' && activeSplitJob && (
            <aside
              data-testid="split-preview-pane"
              className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs lg:sticky lg:top-20 overflow-hidden"
            >
              <div className="bg-[#0B2620] text-white p-5">
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{ backgroundColor: activeSplitJob.logoBgColor || '#134E4A' }}
                  >
                    {activeSplitJob.companyLogoText}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-white leading-snug">{activeSplitJob.title}</h2>
                    <p className="text-xs text-amber-300 mt-0.5">{activeSplitJob.company}</p>
                    <p className="text-[11px] text-[#CBE3DC] mt-1">
                      {activeSplitJob.location} · {activeSplitJob.workMode}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {splitApplied ? (
                    <span className="flex-1 py-2 px-3 bg-emerald-900/60 border border-emerald-400/40 text-emerald-200 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Application Submitted
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setApplyJobModal(activeSplitJob)}
                      className="flex-1 py-2 px-4 bg-amber-400 hover:bg-amber-300 text-[#0B2620] font-bold text-xs rounded-lg inline-flex items-center justify-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Fast-Track Apply</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleSaveJob(activeSplitJob.id)}
                    className={`p-2 rounded-lg border transition-colors ${
                      splitSaved
                        ? 'bg-emerald-700 border-emerald-500 text-white'
                        : 'bg-[#12372F] border-[#23594D] text-[#CBE3DC] hover:text-white'
                    }`}
                    aria-label="Save job from preview"
                  >
                    <Bookmark className={`w-4 h-4 ${splitSaved ? 'fill-white' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-4 max-h-[62vh] overflow-y-auto text-xs">
                <div className="grid grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Compensation</span>
                    <span className="font-bold text-slate-900 font-mono tabular-nums">{activeSplitJob.salary}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Openings</span>
                    <span className="font-bold text-slate-900 font-mono tabular-nums">
                      {activeSplitJob.vacancies} Vacancies
                    </span>
                  </div>
                </div>

                {splitMatchResult && (
                  <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <div className="flex items-center justify-between font-bold text-emerald-950">
                      <span>AI Skill Compatibility</span>
                      <span className="font-mono tabular-nums">{splitMatchResult.score}%</span>
                    </div>
                    {splitMatchResult.missingSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {splitMatchResult.missingSkills.map((s) => (
                          <a
                            key={s}
                            href={buildSkillTestTabUrl(s, sessionToken)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[11px] inline-flex items-center gap-1"
                          >
                            <span>{s}</span>
                            <span className="font-bold inline-flex items-center gap-0.5">
                              Test <ExternalLink className="w-2.5 h-2.5" />
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="font-bold text-slate-900 mb-1">About the Role</h3>
                  <p className="text-slate-600 leading-relaxed">{activeSplitJob.description}</p>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 mb-1.5">Key Responsibilities</h3>
                  <ul className="space-y-1 text-slate-600 list-disc list-inside">
                    {activeSplitJob.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 mb-1.5">Candidate Perks</h3>
                  <div className="space-y-1">
                    {activeSplitJob.perks.map((perk, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-slate-700">
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Floating Comparison Bar when jobs are selected */}
      {compareJobIds.length > 0 && (
        <div
          data-testid="compare-floating-bar"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[#0B2620] text-white border border-[#23594D] shadow-2xl rounded-2xl px-4 py-3 flex items-center gap-4 max-w-[95vw]"
        >
          <div className="flex items-center gap-2 text-xs">
            <Scale className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-semibold whitespace-nowrap">
              <span className="font-mono tabular-nums text-amber-300">{compareJobIds.length}</span> / 3 selected for compare
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearCompareJobs}
              className="px-2.5 py-1.5 text-xs text-[#CBE3DC] hover:text-white rounded-lg"
            >
              Clear
            </button>
            <button
              type="button"
              data-testid="open-compare-modal-btn"
              onClick={() => setCompareModalOpen(true)}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-[#0B2620] text-xs font-bold rounded-lg whitespace-nowrap"
            >
              Compare Side-by-Side
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
