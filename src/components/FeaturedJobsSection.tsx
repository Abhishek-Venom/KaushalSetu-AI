import React, { useState, useMemo } from 'react';
import { useJobContext } from '../context/JobContext';
import { JobCard } from './JobCard';
import { ArrowRight, Sparkles } from 'lucide-react';

type SpotlightTab = 'all' | 'remote' | 'tech' | 'green-agri';

export const FeaturedJobsSection: React.FC = () => {
  const { jobs, setActiveView } = useJobContext();
  const [spotlightTab, setSpotlightTab] = useState<SpotlightTab>('all');

  const featured = useMemo(() => {
    if (spotlightTab === 'remote') {
      return jobs.filter((j) => j.workMode === 'Remote').slice(0, 4);
    }
    if (spotlightTab === 'tech') {
      return jobs
        .filter((j) => j.category === 'IT & Software Development' || j.category === 'Data & Analytics')
        .slice(0, 4);
    }
    if (spotlightTab === 'green-agri') {
      return jobs
        .filter(
          (j) => j.category === 'Solar & Renewable Energy' || j.category === 'Agri-Tech & Logistics'
        )
        .slice(0, 4);
    }
    return jobs.slice(0, 4);
  }, [jobs, spotlightTab]);

  return (
    <section className="py-14 bg-[#F6F8F7] border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Verified Openings</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Featured Jobs &amp; Internships for Freshers
            </h2>
          </div>
          <button
            onClick={() => {
              setActiveView('jobs');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 group self-start md:self-auto"
          >
            <span>View all {jobs.length} openings</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Interactive Spotlight Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'Top Featured' },
            { id: 'remote', label: 'Work From Village (Remote)' },
            { id: 'tech', label: 'IT, Python & Data' },
            { id: 'green-agri', label: 'EV, Solar & Agri-Tech' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSpotlightTab(tab.id as SpotlightTab)}
              className={`cursor-option option-interactive px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                spotlightTab === tab.id
                  ? 'bg-[#0B2620] border-[#0B2620] text-amber-300 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-500 hover:bg-emerald-50/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {featured.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => {
              setActiveView('jobs');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="cursor-option btn-sheen px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition-colors shadow-md inline-flex items-center gap-2"
          >
            <span>Explore All {jobs.length} Opportunities with Filters &amp; Compare</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
