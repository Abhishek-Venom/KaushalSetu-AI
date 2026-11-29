import React, { useState } from 'react';
import { useJobContext } from '../context/JobContext';
import heroYouthImg from '../assets/images/hero_rural_youth_1795893647396.jpg';
import { Search, MapPin, Sparkles, ArrowRight, GraduationCap } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { jobs, updateFilters, setActiveView, setCommandPaletteOpen } = useJobContext();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({
      keyword,
      location,
      category,
    });
    setActiveView('jobs');
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleQuickTagClick = (tagKeyword: string) => {
    updateFilters({ keyword: tagKeyword });
    setActiveView('jobs');
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <section className="relative bg-gradient-to-b from-[#0B2620] via-[#10352D] to-[#144238] text-white pt-10 pb-14 px-4 sm:px-6 lg:px-8 border-b border-[#1D4E43] overflow-hidden">
      <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="max-w-6xl mx-auto relative z-10">
        {/* 2-Column Editorial Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-semibold tracking-wide self-start">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI-Driven Career Pathways for Rural Youth</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-[1.12] text-balance max-w-2xl">
              Bridge Your Skills to <span className="text-amber-400">Your Future</span>
            </h1>

            <p className="text-sm sm:text-base text-[#CBE3DC] leading-relaxed font-normal max-w-xl">
              An intelligent skill-matching engine designed for B.Tech, Diploma, BCA, and vocational graduates from rural & Tier-2/Tier-3 districts. Discover verified fresher jobs, measure your skill gaps, and access free certified learning modules.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#A8CBC2]">
              <span>Skill-first matching</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Free Govt. certification roadmaps</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Pan-India fresher &amp; remote roles</span>
            </div>
          </div>

          {/* Right Editorial Media Showcase */}
          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-72 lg:h-full lg:min-h-[270px] rounded-2xl overflow-hidden border border-[#23594D] shadow-2xl bg-[#0F322A]">
              {!heroImgError ? (
                <img
                  src={heroYouthImg}
                  alt="Rural and Tier-2 Indian engineering students collaborating on laptop and hardware prototype"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#123B32] via-[#0F322A] to-[#0B2620] flex flex-col items-center justify-center p-6 text-center">
                  <GraduationCap className="w-12 h-12 text-amber-400 mb-3" />
                  <span className="text-sm font-bold text-white">Rural &amp; Tier-2 Engineering Talent</span>
                  <span className="text-xs text-[#A8CBC2] mt-1">Connecting campus skills to verified careers</span>
                </div>
              )}

              {/* Measured Scrim & Caption */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2620]/90 via-[#0B2620]/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-semibold text-white">Campus-to-Career Skill Bridge</div>
                  <div className="text-[11px] text-[#CBE3DC]">Verified fresher jobs across 10+ states</div>
                </div>
                <span className="font-mono tabular-nums text-xs font-bold text-amber-300 whitespace-nowrap">
                  0–1 Yrs Exp
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Integrated Search Bar (Naukri-inspired clean layout) */}
        <div className="mt-8 bg-white rounded-2xl p-3 sm:p-4 shadow-2xl text-slate-800 border border-[#D4E0DC]">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Input 1: Skills & Titles */}
            <div className="md:col-span-5 relative flex items-center">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Skills, designations, companies (e.g. React, Python, Excel)"
                className="w-full pl-10 pr-3 py-3 text-sm text-slate-900 bg-slate-50 hover:bg-slate-100/80 focus:bg-white rounded-xl border border-slate-200 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 outline-none transition-colors"
                aria-label="Search by skills or job title"
              />
            </div>

            {/* Input 2: Location / District */}
            <div className="md:col-span-3 relative flex items-center">
              <MapPin className="w-5 h-5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="District, City (e.g. Patna, Jhansi, Remote)"
                className="w-full pl-10 pr-3 py-3 text-sm text-slate-900 bg-slate-50 hover:bg-slate-100/80 focus:bg-white rounded-xl border border-slate-200 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 outline-none transition-colors"
                aria-label="Search by location or district"
              />
            </div>

            {/* Input 3: Sector / Category */}
            <div className="md:col-span-2 relative flex items-center">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-3 text-sm text-slate-700 bg-slate-50 hover:bg-slate-100/80 focus:bg-white rounded-xl border border-slate-200 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 outline-none transition-colors"
                aria-label="Filter by Job Sector"
              >
                <option value="">All Sectors</option>
                <option value="IT & Software Development">IT & Software</option>
                <option value="Data & Analytics">Data & Analytics</option>
                <option value="Agri-Tech & Logistics">Agri-Tech</option>
                <option value="Digital Services & E-Governance">Digital / CSC</option>
                <option value="Rural Banking & Finance">Rural Banking</option>
                <option value="Solar & Renewable Energy">Solar Energy</option>
                <option value="Telecom & Networking">Telecom</option>
                <option value="Customer Support & Operations">Support & Ops</option>
              </select>
            </div>

            {/* Submit CTA */}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="btn-sheen w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-semibold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Find Jobs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Quick Search Tags + Command Palette */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-slate-700">Popular searches:</span>
              {['Node.js', 'Flutter', 'Cybersecurity', 'Power BI', 'AWS Cloud', 'React Developer', 'Solar Technician'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleQuickTagClick(tag)}
                  className="cursor-option option-interactive text-slate-600 hover:text-emerald-900 hover:bg-emerald-50 px-2 py-0.5 rounded-md border border-transparent hover:border-emerald-200 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              data-testid="hero-quick-jump-btn"
              className="cursor-option option-interactive px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 border border-slate-200 hover:border-emerald-300 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap"
            >
              Quick Jump (⌘K)
            </button>
          </div>
        </div>

        {/* 4-Item Proof & Trust Grid (full-width below split hero) */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card-lift hover-spotlight hover-spotlight-dark bg-[#0F322A]/85 border border-[#23594D] hover:border-amber-400/50 rounded-xl p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono tabular-nums" data-testid="hero-jobs-count">
              {jobs.length}+
            </div>
            <div className="text-xs text-white mt-1 font-medium">Verified Fresher Jobs</div>
            <div className="text-[11px] text-[#A2C8BE]">Rural &amp; Tier-2 hubs</div>
          </div>

          <div className="card-lift hover-spotlight hover-spotlight-dark bg-[#0F322A]/85 border border-[#23594D] hover:border-amber-400/50 rounded-xl p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono tabular-nums">100%</div>
            <div className="text-xs text-white mt-1 font-medium">Transparent Matching</div>
            <div className="text-[11px] text-[#A2C8BE]">Real skill-gap breakdown</div>
          </div>

          <div className="card-lift hover-spotlight hover-spotlight-dark bg-[#0F322A]/85 border border-[#23594D] hover:border-amber-400/50 rounded-xl p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono tabular-nums">Free</div>
            <div className="text-xs text-white mt-1 font-medium">Govt. Skilling Links</div>
            <div className="text-[11px] text-[#A2C8BE]">PMKVY, SWAYAM &amp; NPTEL</div>
          </div>

          <div className="card-lift hover-spotlight hover-spotlight-dark bg-[#0F322A]/85 border border-[#23594D] hover:border-amber-400/50 rounded-xl p-4 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono tabular-nums">36</div>
            <div className="text-xs text-white mt-1 font-medium">States &amp; UTs Covered</div>
            <div className="text-[11px] text-[#A2C8BE]">Pan-India district mapping</div>
          </div>
        </div>
      </div>
    </section>
  );
};
