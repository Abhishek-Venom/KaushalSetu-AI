import React, { useMemo, useState } from 'react';
import { useJobContext } from '../context/JobContext';
import {
  SKILL_TEST_CATALOG,
  buildSkillTestTabUrl,
  type SkillCatalogItem,
} from '../data/skillTestCatalog';
import { computeSkillMarketDemand } from '../utils/salaryAndSkillsInsights';
import { handleSpotlightMove } from '../utils/hoverSpotlight';
import skillHubLabImg from '../assets/images/skill_hub_lab_1795983431833.jpg';
import {
  ShieldCheck,
  Search,
  ExternalLink,
  CheckCircle2,
  Briefcase,
  TrendingUp,
  Clock,
  Award,
  ArrowRight,
  Lock,
} from 'lucide-react';

type CategoryFilter = 'All' | SkillCatalogItem['category'];
type StatusFilter = 'all' | 'verified' | 'unverified';

const CATEGORY_TABS: CategoryFilter[] = [
  'All',
  'Software & IT',
  'Data & Testing',
  'Digital & Office',
  'Rural Field & Energy',
];

export const SkillHubView: React.FC = () => {
  const { jobs, currentUser, sessionToken, updateFilters, setActiveView, openAuthPage } = useJobContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const demandList = useMemo(
    () => computeSkillMarketDemand(jobs, SKILL_TEST_CATALOG, currentUser?.skills || []),
    [jobs, currentUser?.skills]
  );

  const topDemand = useMemo(() => demandList.slice(0, 8), [demandList]);
  const maxJobCount = Math.max(1, ...topDemand.map((d) => d.totalJobCount));

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return demandList.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (statusFilter === 'verified' && !item.isVerified) return false;
      if (statusFilter === 'unverified' && item.isVerified) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [demandList, selectedCategory, statusFilter, searchQuery]);

  const verifiedCount = useMemo(
    () => demandList.filter((d) => d.isVerified).length,
    [demandList]
  );

  const handleBrowseSkillJobs = (skillName: string) => {
    updateFilters({ keyword: skillName });
    setActiveView('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pb-14">
      {/* Deep Cyan-Teal Editorial Hero Header */}
      <section className="relative bg-gradient-to-br from-[#07333A] via-[#0B4650] to-[#0E5965] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-[#176572] overflow-hidden">
        <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-teal-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-teal-300" />
              <span>Proctored Skill Verification Hub · LinkedIn &amp; HackerRank Inspired</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
              Verify Your Skills. Unlock Higher Matches.
            </h1>
            <p className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed">
              Every badge on KaushalSetu AI is earned—never self-typed. Pass 10-minute tab-proctored online exams (10 MCQs each) across {SKILL_TEST_CATALOG.length} technical, analytical, and rural-field skills to prove job readiness to employers.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="card-lift bg-[#06292F]/90 border border-[#1B6B78] rounded-xl px-4 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold text-teal-300 font-mono tabular-nums">
                {SKILL_TEST_CATALOG.length}
              </div>
              <div className="text-[11px] text-cyan-100">Proctored Tests</div>
            </div>
            <div className="card-lift bg-[#06292F]/90 border border-[#1B6B78] rounded-xl px-4 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold text-amber-300 font-mono tabular-nums">
                {verifiedCount}
              </div>
              <div className="text-[11px] text-cyan-100">Your Verified</div>
            </div>
            <div className="card-lift bg-[#06292F]/90 border border-[#1B6B78] rounded-xl px-4 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold text-white font-mono tabular-nums">
                60%
              </div>
              <div className="text-[11px] text-cyan-100">Pass Threshold</div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {/* Market Demand Bar Chart + Anti-Cheating Rules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            data-testid="skill-demand-chart"
            className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-700" />
                  <span>Top In-Demand Skills Across {jobs.length} Active Openings</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live demand computed from employer requirements and verified average packages.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500">Live Catalog Analytics</span>
            </div>

            <div className="space-y-3">
              {topDemand.map((skill) => {
                const widthPct = Math.max(12, Math.round((skill.totalJobCount / maxJobCount) * 100));
                const avgLpa =
                  skill.avgSalaryInr > 0 ? `₹${(skill.avgSalaryInr / 100000).toFixed(1)}L avg` : '—';
                return (
                  <div key={skill.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-slate-800 truncate">{skill.name}</span>
                        {skill.isVerified && (
                          <span className="text-[10px] font-bold text-emerald-800">· Verified ✓</span>
                        )}
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-slate-600 shrink-0">
                        {skill.totalJobCount} jobs · {avgLpa}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          skill.isVerified
                            ? 'bg-emerald-600'
                            : 'bg-gradient-to-r from-[#07333A] to-teal-500'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
            <div className="relative h-40 w-full overflow-hidden bg-[#07333A]">
              <img
                src={skillHubLabImg}
                alt="Young Indian engineering graduates taking proctored skill tests in a district innovation lab"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07333A]/90 via-[#07333A]/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-xs text-white">
                <span className="font-bold">District Assessment Standard</span>
                <span className="font-mono text-[11px] text-teal-300">Tab-Proctored</span>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-800 uppercase tracking-wider">
                  <Lock className="w-4 h-4" />
                  <span>Exam Integrity Rules</span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  How Proctored Verification Works
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="font-mono font-bold text-teal-700">01.</span>
                    <span>Each test opens in an isolated browser tab with a 10-minute countdown timer and starts right away without re-login.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono font-bold text-teal-700">02.</span>
                    <span>Switching tabs, minimizing the browser, or copying text auto-submits and disqualifies the attempt.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono font-bold text-teal-700">03.</span>
                    <span>Score 60% or higher (6/10 MCQs) to instantly sync the verified skill onto your Candidate Profile.</span>
                  </li>
                </ul>
              </div>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => openAuthPage('signup')}
                className="btn-sheen cursor-option w-full py-2.5 px-4 bg-[#07333A] hover:bg-[#0B4650] text-teal-300 font-bold text-xs rounded-xl transition-colors"
              >
                Sign Up Free to Earn Verified Skills →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveView('dashboard')}
                className="cursor-option w-full py-2.5 px-4 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-bold text-xs rounded-xl transition-colors"
              >
                View {verifiedCount} Verified Skills on Dashboard →
              </button>
            )}
            </div>
          </aside>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Skill categories">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-option option-interactive px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#07333A] text-teal-300 shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search Box */}
              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search React, Flutter, Cyber..."
                  aria-label="Search skill tests"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-emerald-700 outline-none"
                />
              </div>

              {/* Verified Filter */}
              <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'unverified', label: 'To Verify' },
                    { id: 'verified', label: 'Verified' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                      statusFilter === opt.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
            <span>
              Showing <span className="font-bold font-mono text-slate-900">{filteredSkills.length}</span>{' '}
              skill assessments
            </span>
            {(searchQuery || selectedCategory !== 'All' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setStatusFilter('all');
                }}
                className="text-emerald-800 hover:underline font-semibold"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Skills Grid */}
        {filteredSkills.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSkills.map((skill) => {
              const avgLpaText =
                skill.avgSalaryInr > 0
                  ? `Avg ₹${(skill.avgSalaryInr / 100000).toFixed(1)} LPA`
                  : 'Entry-Level Role Skill';

              return (
                <article
                  key={skill.name}
                  onMouseMove={handleSpotlightMove}
                  data-testid={`skill-hub-card-${skill.name}`}
                  className={`card-lift hover-spotlight bg-white rounded-2xl border p-5 flex flex-col justify-between shadow-xs group ${
                    skill.isVerified ? 'border-emerald-300' : 'border-slate-200 hover:border-teal-600'
                  }`}
                >
                  <div className="space-y-3 relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-medium text-slate-500">
                          {skill.category}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">{skill.name}</h3>
                      </div>

                      {skill.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 shrink-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-800 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          {skill.durationMinutes}m · {skill.questionCount} Qs
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-slate-800">
                        <Briefcase className="w-3.5 h-3.5 text-emerald-700" />
                        {skill.totalJobCount} Openings
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-emerald-800 font-semibold">
                        {avgLpaText}
                      </span>
                    </div>

                    {skill.sampleCompanies.length > 0 && (
                      <p className="text-[11px] text-slate-500 line-clamp-1">
                        Hiring: {skill.sampleCompanies.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleBrowseSkillJobs(skill.name)}
                      className="text-xs font-semibold text-slate-700 hover:text-emerald-800 inline-flex items-center gap-1 transition-colors"
                    >
                      <span>View Jobs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    {skill.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <Award className="w-3.5 h-3.5" />
                        Added to Profile
                      </span>
                    ) : currentUser ? (
                      <a
                        href={buildSkillTestTabUrl(skill.name, sessionToken)}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`skill-hub-test-link-${skill.name}`}
                        className="btn-sheen px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
                      >
                        <span>Take Test</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openAuthPage('signup')}
                        className="px-3.5 py-2 bg-[#07333A] hover:bg-[#0B4650] text-teal-300 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        Sign In to Test
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-sm font-semibold text-slate-800">No skills match your current filter.</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing the search box or choosing All categories.</p>
          </div>
        )}
      </div>
    </div>
  );
};
