import React, { useState, useMemo } from 'react';
import { useJobContext } from '../context/JobContext';
import { POPULAR_CATEGORIES } from '../data/sampleJobs';
import { computeCategoryCounts } from '../utils/careerInsights';
import { handleSpotlightMove } from '../utils/hoverSpotlight';
import softwarePathwayImg from '../assets/images/pathway_software_fresher_1795893648542.jpg';
import agritechPathwayImg from '../assets/images/pathway_agritech_solar_1795893648482.jpg';
import digitalSevaPathwayImg from '../assets/images/pathway_digital_seva_1795893649344.jpg';
import { Code, Sprout, Globe, Landmark, Sun, Radio, BarChart3, Headphones, ArrowUpRight } from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Code: <Code className="w-5 h-5" />,
  Sprout: <Sprout className="w-5 h-5" />,
  Globe: <Globe className="w-5 h-5" />,
  Landmark: <Landmark className="w-5 h-5" />,
  Sun: <Sun className="w-5 h-5" />,
  Radio: <Radio className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />,
  Headphones: <Headphones className="w-5 h-5" />,
};

interface PathwaySpotlight {
  id: string;
  title: string;
  subtitle: string;
  categoryFilter: string;
  imageSrc: string;
  imageAlt: string;
  fallbackIcon: React.ReactNode;
}

const PATHWAY_SPOTLIGHTS: PathwaySpotlight[] = [
  {
    id: 'software',
    title: 'Software & Web Development',
    subtitle: 'React, Python, QA & full-stack trainee roles open to Tier-2/Tier-3 college graduates.',
    categoryFilter: 'IT & Software Development',
    imageSrc: softwarePathwayImg,
    imageAlt: 'Young Indian software fresher coding web interfaces on a laptop',
    fallbackIcon: <Code className="w-8 h-8 text-amber-400" />,
  },
  {
    id: 'agritech',
    title: 'Agri-Tech & Clean Energy',
    subtitle: 'Smart farm IoT sensors, drone telemetry & PM-KUSUM solar field technician openings.',
    categoryFilter: 'Agri-Tech & Logistics',
    imageSrc: agritechPathwayImg,
    imageAlt: 'Young Indian engineer inspecting solar array and agri-IoT weather sensor',
    fallbackIcon: <Sprout className="w-8 h-8 text-amber-400" />,
  },
  {
    id: 'digitalseva',
    title: 'Digital Seva & Rural Fintech',
    subtitle: 'CSC e-governance, micro-banking operations & district digital coordination careers.',
    categoryFilter: 'Digital Services & E-Governance',
    imageSrc: digitalSevaPathwayImg,
    imageAlt: 'Young Indian woman digital coordinator assisting local citizen on laptop',
    fallbackIcon: <Globe className="w-8 h-8 text-amber-400" />,
  },
];

export const PopularCategories: React.FC = () => {
  const { jobs, updateFilters, setActiveView } = useJobContext();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const categoryCounts = useMemo(() => computeCategoryCounts(jobs), [jobs]);

  const handleCategorySelect = (categoryTitle: string) => {
    updateFilters({ category: categoryTitle });
    setActiveView('jobs');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  return (
    <section className="py-14 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-1">
              Employment Sectors
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Popular Job Categories for Rural Freshers
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md">
            Targeted roles curated for students with IT, vocational, diploma, and degree backgrounds.
          </p>
        </div>

        {/* 3 Visual Rural Career Pathway Spotlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {PATHWAY_SPOTLIGHTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onMouseMove={handleSpotlightMove}
              onClick={() => handleCategorySelect(item.categoryFilter)}
              className="card-lift cursor-inspect hover-spotlight hover-spotlight-dark group relative rounded-2xl overflow-hidden border border-slate-200 hover:border-emerald-600 shadow-xs hover:shadow-xl transition-all text-left bg-[#0B2620]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#10352D]">
                {!failedImages[item.id] ? (
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#144238] to-[#0B2620] flex items-center justify-center">
                    {item.fallbackIcon}
                  </div>
                )}
              </div>

              {/* Scrim overlay for WCAG AA contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2620] via-[#0B2620]/45 to-transparent pointer-events-none" />

              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white z-10">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                    {item.title}
                  </h3>
                  <ArrowUpRight className="w-4 h-4 text-amber-400 shrink-0 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="text-xs text-[#D5E9E3] mt-1 line-clamp-2 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* 8 Sector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_CATEGORIES.map((cat) => {
            const liveCount = categoryCounts[cat.title] ?? cat.count;
            return (
              <button
                key={cat.id}
                onMouseMove={handleSpotlightMove}
                onClick={() => handleCategorySelect(cat.title)}
                className="card-lift cursor-option hover-spotlight group text-left p-5 rounded-xl border border-slate-200 bg-[#F6F8F7] hover:bg-white hover:border-emerald-600 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-700 group-hover:text-white group-hover:scale-110 group-hover:-rotate-3 transition-all duration-200">
                      {CATEGORY_ICONS[cat.iconName]}
                    </div>
                    <span className="text-xs font-semibold text-slate-500 font-mono tabular-nums group-hover:text-emerald-700 transition-colors">
                      {liveCount} Openings
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-emerald-900 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                </div>

                <div className="relative z-10 mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-semibold text-emerald-700">
                  <span>Browse Jobs</span>
                  <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
