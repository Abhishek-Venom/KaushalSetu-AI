import React, { useMemo, useState } from 'react';
import { useJobContext } from '../context/JobContext';
import {
  estimateSalaryBreakdown,
  analyzeResumeJobFit,
  computeEmployerDirectory,
  type CityTier,
} from '../utils/salaryAndSkillsInsights';
import { buildSkillTestTabUrl } from '../data/skillTestCatalog';
import ruralRemoteWorkspaceImg from '../assets/images/rural_remote_workspace_1795983433053.jpg';
import { AiCareerCoachPanel } from './AiCareerCoachPanel';
import { generateAiBridgeRoadmap, type BridgeRoadmapResponse } from '../utils/aiClient';
import { handleSpotlightMove } from '../utils/hoverSpotlight';
import {
  IndianRupee,
  FileSearch,
  Building2,
  Calculator,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  Search,
  MapPin,
  Briefcase,
  Bot,
  Loader2,
  Laptop,
} from 'lucide-react';

type ToolTab = 'salary' | 'ats' | 'companies' | 'ai-coach';

const INTERVIEW_PREP_GROUPS = [
  {
    id: 'frontend',
    track: 'Frontend, React & TypeScript',
    items: [
      {
        q: 'How do you make a React web app fast for rural users on slower 4G phones?',
        a: 'Minimize third-party JS bundles, lazy-load heavy views, compress images, use semantic HTML/CSS instead of heavy UI animations, and cache reference lists cleanly.',
      },
      {
        q: 'What is the difference between interface, unknown, and any in TypeScript?',
        a: 'An interface defines strict object shape contracts checked at compile time, while unknown enforces safe runtime type narrowing before calling methods—preventing silent bugs caused by any.',
      },
    ],
  },
  {
    id: 'backend-data',
    track: 'Node.js, Python, SQL & Power BI',
    items: [
      {
        q: 'Why must backend APIs always parameterize SQL queries instead of concatenating user input?',
        a: 'Parameterized queries separate SQL structure from user data, preventing SQL Injection attacks even if a user enters malicious quotes or SQL keywords.',
      },
      {
        q: 'How do you clean messy district survey CSVs before building a Power BI dashboard?',
        a: 'Use Power Query Editor to standardize State/District spellings, trim whitespace, remove duplicate rows, fix numeric column types, and map a clean Date table.',
      },
    ],
  },
  {
    id: 'cloud-cyber',
    track: 'Cloud Operations & Cybersecurity',
    items: [
      {
        q: 'What does the Principle of Least Privilege mean in AWS/Linux administration?',
        a: 'Every user, script, or service receives only the minimum read/write/execute permissions required to perform its job—limiting blast radius if a token leaks.',
      },
      {
        q: 'How does salting + scrypt/bcrypt protect stored candidate passwords?',
        a: 'A unique cryptographic salt defeats precomputed rainbow tables, and slow key derivation makes brute-force guessing computationally impractical.',
      },
    ],
  },
  {
    id: 'hr-rural',
    track: 'HR & Rural Initiative Readiness',
    items: [
      {
        q: 'How do you handle a customer or farmer who prefers regional Hindi/local dialect over English?',
        a: 'Listen patiently in their preferred regional language, avoid technical jargon, confirm details clearly step by step, and log accurate English/Hindi notes in the CRM.',
      },
      {
        q: 'How do you stay productive and reliable when working remotely from a district town?',
        a: 'Maintain a quiet workspace with dual-SIM mobile hotspot backup, send proactive daily standup updates on Slack/GitHub, and batch heavy uploads during off-peak hours.',
      },
    ],
  },
];

export const CareerToolsView: React.FC = () => {
  const { jobs, currentUser, sessionToken, updateFilters, setActiveView } = useJobContext();
  const [activeTab, setActiveTab] = useState<ToolTab>('salary');
  const [ruralImgError, setRuralImgError] = useState(false);

  // Tool 1: Salary & Living Savings Calculator
  const [annualCtc, setAnnualCtc] = useState<number>(360000);
  const [cityTier, setCityTier] = useState<CityTier>('rural');
  const salaryBreakdown = useMemo(
    () => estimateSalaryBreakdown(annualCtc, cityTier),
    [annualCtc, cityTier]
  );

  // Tool 2: ATS Resume & Job Fit + AI Bridge Roadmap
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || '');
  const [extraKeywords, setExtraKeywords] = useState<string>('Git & GitHub, HTML5 & CSS3');
  const [atsRoadmapLoading, setAtsRoadmapLoading] = useState(false);
  const [atsRoadmapError, setAtsRoadmapError] = useState<string | null>(null);
  const [atsRoadmap, setAtsRoadmap] = useState<BridgeRoadmapResponse | null>(null);

  const targetJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) || jobs[0],
    [jobs, selectedJobId]
  );
  const atsReport = useMemo(
    () => (targetJob ? analyzeResumeJobFit(targetJob, currentUser, extraKeywords) : null),
    [targetJob, currentUser, extraKeywords]
  );

  const handleGenerateAtsRoadmap = async () => {
    if (!targetJob || !atsReport) return;
    setAtsRoadmapLoading(true);
    setAtsRoadmapError(null);

    const res = await generateAiBridgeRoadmap({
      targetRole: targetJob.title,
      acquiredSkills: atsReport.matchedRequired,
      missingSkills: atsReport.missingRequired,
      state: currentUser?.state,
      district: currentUser?.district,
    });

    setAtsRoadmapLoading(false);
    if (!res.ok || !res.data) {
      setAtsRoadmapError(res.error || 'Unable to generate AI career roadmap right now.');
      return;
    }
    setAtsRoadmap(res.data);
  };

  // Tool 3: Company Directory & Interview Prep
  const [companySearch, setCompanySearch] = useState('');
  const [openQuestionKey, setOpenQuestionKey] = useState<string>('frontend-0');
  const employers = useMemo(() => {
    const all = computeEmployerDirectory(jobs);
    const q = companySearch.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (c) =>
        c.company.toLowerCase().includes(q) ||
        c.states.some((s) => s.toLowerCase().includes(q)) ||
        c.topSkills.some((s) => s.toLowerCase().includes(q))
    );
  }, [jobs, companySearch]);

  const handleBrowseSalaryBand = () => {
    updateFilters({ minSalary: annualCtc >= 300000 ? 300000 : 250000 });
    setActiveView('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewCompanyJobs = (companyName: string) => {
    updateFilters({ keyword: companyName });
    setActiveView('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pb-14">
      {/* Espresso Copper Header Banner */}
      <section className="relative bg-gradient-to-br from-[#261812] via-[#3A241B] to-[#4D3023] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-[#593A2C] overflow-hidden">
        <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Career Intelligence Suite · AmbitionBox &amp; Jobscan Inspired</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
              Fresher Career Tools &amp; Salary Insights
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/85 leading-relaxed">
              Calculate your real monthly in-hand salary &amp; rural savings advantage, scan your resume against any job description, and prepare with verified company hiring insights.
            </p>
          </div>

          {/* Interactive Tool Switcher */}
          <div
            className="flex flex-wrap gap-1.5 p-1 bg-[#1B110D] border border-[#593A2C] rounded-xl shrink-0"
            role="tablist"
            aria-label="Career tools"
          >
            {(
              [
                { id: 'salary', label: 'Salary & Savings', icon: <Calculator className="w-3.5 h-3.5" /> },
                { id: 'ats', label: 'ATS Job Scanner', icon: <FileSearch className="w-3.5 h-3.5" /> },
                { id: 'companies', label: 'Companies & Prep', icon: <Building2 className="w-3.5 h-3.5" /> },
                { id: 'ai-coach', label: 'AI Career Coach', icon: <Bot className="w-3.5 h-3.5" /> },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                data-testid={`career-tool-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`${tab.id === 'ai-coach' ? 'cursor-ai' : 'cursor-option'} option-interactive px-3.5 py-2 text-xs font-bold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-amber-400 text-[#261812] shadow-xs'
                    : 'text-amber-100/80 hover:text-white hover:bg-[#3A241B]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* TAB 1: IN-HAND SALARY & RURAL SAVINGS ESTIMATOR */}
        {activeTab === 'salary' && (
          <div
            data-testid="tool-salary-calculator"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-view-enter"
          >
            {/* Controls Card */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 flex flex-col justify-between">
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    In-Hand Salary &amp; Savings Estimator
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Compare how much you actually save per month working from your home district vs relocating to a Tier-2 or Metro city.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="ctc-slider" className="text-xs font-bold text-slate-700">
                      Offered Annual Package (CTC)
                    </label>
                    <span
                      data-testid="salary-ctc-display"
                      className="text-base font-extrabold text-emerald-800 font-mono tabular-nums"
                    >
                      ₹{(annualCtc / 100000).toFixed(2)} LPA
                    </span>
                  </div>
                  <input
                    id="ctc-slider"
                    type="range"
                    min={180000}
                    max={800000}
                    step={20000}
                    value={annualCtc}
                    onChange={(e) => setAnnualCtc(Number(e.target.value))}
                    className="w-full accent-emerald-700 cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {[240000, 320000, 420000, 500000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAnnualCtc(preset)}
                        className={`cursor-option option-interactive px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                          annualCtc === preset
                            ? 'bg-[#0B2620] text-amber-300 border-[#0B2620]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-emerald-500'
                        }`}
                      >
                        ₹{(preset / 100000).toFixed(1)}L
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-2">
                    Work Location &amp; Living Tier
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {(
                      [
                        {
                          id: 'rural',
                          title: 'Rural / Home District (Remote or Local)',
                          desc: 'Stay with family · Low rent & commute (~₹5,500/mo)',
                        },
                        {
                          id: 'tier2',
                          title: 'Tier-2 Regional Hub (Patna, Jaipur, Indore)',
                          desc: 'Shared hostel / PG & local transit (~₹11,500/mo)',
                        },
                        {
                          id: 'metro',
                          title: 'Metro Tech City (Bengaluru, Mumbai, NCR)',
                          desc: 'Urban PG, high rent & commute (~₹22,500/mo)',
                        },
                      ] as const
                    ).map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        data-testid={`city-tier-${tier.id}`}
                        onClick={() => setCityTier(tier.id)}
                        onMouseMove={handleSpotlightMove}
                        className={`cursor-option option-interactive hover-spotlight p-3 rounded-xl border text-left transition-colors ${
                          cityTier === tier.id
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-emerald-400'
                        }`}
                      >
                        <div className="relative z-10 text-xs font-bold">{tier.title}</div>
                        <div className="relative z-10 text-[11px] text-slate-500 mt-0.5">{tier.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBrowseSalaryBand}
                className="btn-sheen w-full py-2.5 px-4 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <span>Browse Jobs Around ₹{(annualCtc / 100000).toFixed(1)} LPA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Results Card */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    Estimated Monthly Cashflow
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    Real Take-Home &amp; Savings Breakdown
                  </h3>
                </div>
                <IndianRupee className="w-6 h-6 text-emerald-700" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Monthly Gross</div>
                  <div className="text-base font-extrabold text-slate-900 font-mono tabular-nums mt-1">
                    ₹{salaryBreakdown.monthlyGross.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">EPF &amp; Tax Est.</div>
                  <div className="text-base font-extrabold text-slate-700 font-mono tabular-nums mt-1">
                    -₹{salaryBreakdown.pfAndDeductions.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-[11px] text-emerald-800 font-semibold">Net In-Hand</div>
                  <div
                    data-testid="salary-net-inhand"
                    className="text-base font-extrabold text-emerald-900 font-mono tabular-nums mt-1"
                  >
                    ₹{salaryBreakdown.monthlyInHand.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0B2620] border border-[#1E5045] text-white">
                  <div className="text-[11px] text-amber-300 font-semibold">Monthly Savings</div>
                  <div
                    data-testid="salary-net-savings"
                    className="text-base font-extrabold text-white font-mono tabular-nums mt-1"
                  >
                    ₹{salaryBreakdown.estimatedMonthlySavings.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Monthly Living Expense & Annual Projection Bar */}
              {(() => {
                const gross = Math.max(salaryBreakdown.monthlyGross, 1);
                const savingsPct = Math.max(0, Math.round((salaryBreakdown.estimatedMonthlySavings / gross) * 100));
                const livingPct = Math.min(100 - savingsPct, Math.round((salaryBreakdown.estimatedLivingExpense / gross) * 100));
                const taxPct = Math.max(0, 100 - savingsPct - livingPct);
                return (
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-800">
                        Monthly Living Cost ({cityTier === 'rural' ? 'Home District' : cityTier === 'tier2' ? 'Tier-2 City' : 'Metro City'})
                      </span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        -₹{salaryBreakdown.estimatedLivingExpense.toLocaleString('en-IN')}/mo · Annual Savings: ₹
                        {(salaryBreakdown.estimatedMonthlySavings * 12).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden flex">
                      <div
                        className="h-full bg-emerald-700 transition-all duration-300"
                        style={{ width: `${savingsPct}%` }}
                        title={`Net Savings (${savingsPct}%)`}
                      />
                      <div
                        className="h-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${livingPct}%` }}
                        title={`Living & Rent Cost (${livingPct}%)`}
                      />
                      <div
                        className="h-full bg-slate-400 transition-all duration-300"
                        style={{ width: `${taxPct}%` }}
                        title={`EPF & Tax (${taxPct}%)`}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700" />
                        Net Savings ({savingsPct}%)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
                        Rent, Food &amp; Commute ({livingPct}%)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-slate-400" />
                        EPF &amp; Tax ({taxPct}%)
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div
                onMouseMove={handleSpotlightMove}
                className="hover-spotlight bg-[#F6F8F7] rounded-xl border border-slate-200 p-4 sm:p-5 mt-auto grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
              >
                <div className="sm:col-span-5 relative h-36 sm:h-full min-h-[130px] rounded-lg overflow-hidden border border-slate-200 bg-[#0B2620]">
                  {!ruralImgError ? (
                    <img
                      src={ruralRemoteWorkspaceImg}
                      alt="Fresher developer working remotely from a bright home-district study desk in India"
                      referrerPolicy="no-referrer"
                      onError={() => setRuralImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0B2620] to-[#1A4D41] flex flex-col items-center justify-center p-4 text-center text-white">
                      <Laptop className="w-8 h-8 text-amber-400 mb-1.5" />
                      <span className="text-xs font-bold">Work From Home District</span>
                    </div>
                  )}
                </div>
                <div className="sm:col-span-7 space-y-2 relative z-10">
                  <div className="flex flex-wrap items-center justify-between text-xs gap-2">
                    <span className="font-bold text-slate-800">
                      Work-From-Village / Tier-2 Wealth Edge
                    </span>
                    <span className="font-mono font-bold text-emerald-800 tabular-nums shrink-0">
                      +₹{salaryBreakdown.ruralSavingsDeltaVsMetro.toLocaleString('en-IN')}/mo edge
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    A ₹{(annualCtc / 100000).toFixed(1)} LPA remote or district-based fresher role lets you save up to{' '}
                    <span className="font-bold text-slate-900 font-mono">
                      ₹{(salaryBreakdown.ruralSavingsDeltaVsMetro * 12).toLocaleString('en-IN')}
                    </span>{' '}
                    more per year compared to paying metro PG rents and daily city transit—putting ₹3.2 LPA at home ahead of ₹5.0 LPA in a metro.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ATS RESUME & JOB FIT SCANNER */}
        {activeTab === 'ats' && targetJob && atsReport && (
          <div
            data-testid="tool-ats-scanner"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-view-enter"
          >
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  ATS Resume &amp; Keyword Scanner
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Benchmark your verified profile and project keywords against any live opening before hitting Apply.
                </p>
              </div>

              <div>
                <label htmlFor="ats-job-select" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Target Job Opening ({jobs.length} Available)
                </label>
                <select
                  id="ats-job-select"
                  value={targetJob.id}
                  onChange={(e) => {
                    setSelectedJobId(e.target.value);
                    setAtsRoadmap(null);
                    setAtsRoadmapError(null);
                  }}
                  className="cursor-option w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-700 outline-none font-medium text-slate-900"
                >
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} — {job.company}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ats-extra-keywords" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Add Skills / Project Keywords from Your CV (Comma-separated)
                </label>
                <textarea
                  id="ats-extra-keywords"
                  rows={4}
                  value={extraKeywords}
                  onChange={(e) => setExtraKeywords(e.target.value)}
                  placeholder="e.g. React, TypeScript, REST APIs, Git & GitHub, SQL"
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-700 outline-none resize-none"
                />
                <span className="text-[11px] text-slate-500 block mt-1">
                  Combined automatically with your {currentUser?.skills.length || 0} test-verified profile skills.
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold text-emerald-700">{targetJob.company}</span>
                  <h3 className="text-lg font-extrabold text-slate-900">{targetJob.title}</h3>
                </div>
                <div className="text-right">
                  <div
                    data-testid="ats-fit-score"
                    className="text-2xl font-extrabold text-emerald-800 font-mono tabular-nums"
                  >
                    {atsReport.atsScore}%
                  </div>
                  <div className="text-xs font-semibold text-slate-600">{atsReport.verdict}</div>
                </div>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-600 to-amber-500 rounded-full transition-all duration-300"
                  style={{ width: `${atsReport.atsScore}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Matched Required ({atsReport.matchedRequired.length})</span>
                  </div>
                  {atsReport.matchedRequired.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {atsReport.matchedRequired.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded bg-white border border-emerald-200 text-emerald-900 font-medium">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 italic">No required skills matched yet.</p>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <div className="font-bold text-amber-950 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Missing Keywords ({atsReport.missingRequired.length})</span>
                  </div>
                  {atsReport.missingRequired.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {atsReport.missingRequired.map((s) => (
                        <a
                          key={s}
                          href={buildSkillTestTabUrl(s, sessionToken)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-0.5 rounded bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 font-medium inline-flex items-center gap-1"
                        >
                          <span>{s}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-emerald-800 font-medium">Zero gaps — 100% required skills covered!</p>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="text-xs font-bold text-slate-800">Actionable Recommendations</div>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {atsReport.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-emerald-700">{idx + 1}.</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-1 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    Want a tailored 2-week bridge project to close missing keywords for {targetJob.title}?
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleGenerateAtsRoadmap()}
                    disabled={atsRoadmapLoading}
                    data-testid="ai-ats-roadmap-btn"
                    className="cursor-ai btn-sheen px-4 py-2 bg-[#261812] hover:bg-[#3A241B] disabled:opacity-50 text-amber-300 font-bold text-xs rounded-xl inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {atsRoadmapLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{atsRoadmapLoading ? 'Building Roadmap...' : 'AI Deep Career Roadmap'}</span>
                  </button>
                </div>

                {atsRoadmapError && (
                  <div
                    role="alert"
                    data-testid="ai-ats-roadmap-error"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{atsRoadmapError}</span>
                  </div>
                )}

                {atsRoadmap && (
                  <div
                    data-testid="ai-ats-roadmap-result"
                    className="p-4 rounded-xl bg-[#FAF6F2] border border-amber-200 space-y-2.5 text-xs"
                  >
                    <div className="font-extrabold text-slate-900 text-sm">
                      {atsRoadmap.projectTitle}
                    </div>
                    <p className="text-slate-600 leading-relaxed">{atsRoadmap.projectBrief}</p>
                    <ul className="space-y-1 text-slate-700">
                      {atsRoadmap.weeklyPlan.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono font-bold text-amber-700">{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-1 text-emerald-900 font-medium">
                      Interview Tip: {atsRoadmap.interviewTip}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EMPLOYER DIRECTORY & INTERVIEW PREP */}
        {activeTab === 'companies' && (
          <div data-testid="tool-companies-prep" className="space-y-8 animate-view-enter">
            {/* Companies Directory */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Verified Hiring Employers ({employers.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Explore organizations actively recruiting rural &amp; Tier-2 freshers across India.
                  </p>
                </div>
                <div className="relative min-w-[240px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                    placeholder="Filter by company, state, or skill..."
                    aria-label="Search hiring employers"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-emerald-700 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {employers.slice(0, 12).map((emp) => (
                  <div
                    key={emp.company}
                    onMouseMove={handleSpotlightMove}
                    className="card-lift hover-spotlight p-4 rounded-xl border border-slate-200 bg-[#FAF6F2] hover:bg-white hover:border-amber-600 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2 relative z-10">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-xs shrink-0"
                          style={{ backgroundColor: emp.logoBgColor }}
                        >
                          {emp.logoText}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900 truncate">{emp.company}</h3>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Briefcase className="w-3 h-3 text-emerald-700" />
                              {emp.openRolesCount} Role{emp.openRolesCount > 1 ? 's' : ''}
                            </span>
                            <span>·</span>
                            <span className="font-mono tabular-nums">{emp.totalVacancies} Vacancies</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {emp.aboutCompany}
                      </p>

                      <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{emp.states.join(', ')} · {emp.workModes.join(' / ')}</span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs relative z-10">
                      <span className="font-mono text-[11px] text-emerald-800 font-semibold">
                        From ₹{(emp.minSalaryInr / 100000).toFixed(1)} LPA
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewCompanyJobs(emp.company)}
                        className="cursor-inspect font-bold text-emerald-800 hover:underline inline-flex items-center gap-1"
                      >
                        <span>View Openings</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Fresher Interview Q&A Bank */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Fresher Technical &amp; HR Interview Prep Bank
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Practice high-frequency questions asked in rural &amp; Tier-2 campus drives.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {INTERVIEW_PREP_GROUPS.map((group) => (
                  <div key={group.id} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-[#F6F8F7]">
                    <h3 className="text-xs font-extrabold text-emerald-900 uppercase tracking-wider">
                      {group.track}
                    </h3>
                    <div className="space-y-2">
                      {group.items.map((item, idx) => {
                        const key = `${group.id}-${idx}`;
                        const isOpen = openQuestionKey === key;
                        return (
                          <div key={key} className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => setOpenQuestionKey(isOpen ? '' : key)}
                              className="cursor-option option-interactive w-full p-3 text-left text-xs font-semibold text-slate-900 flex items-center justify-between gap-2 hover:bg-amber-50/60"
                            >
                              <span>{item.q}</span>
                              {isOpen ? (
                                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                            </button>
                            {isOpen && (
                              <div className="px-3 pb-3 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
                                {item.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AI CAREER COACH & MOCK INTERVIEW SIMULATOR */}
        {activeTab === 'ai-coach' && <AiCareerCoachPanel />}
      </div>
    </div>
  );
};
