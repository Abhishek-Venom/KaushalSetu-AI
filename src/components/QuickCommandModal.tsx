import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useJobContext, type AppView } from '../context/JobContext';
import { SKILL_TEST_CATALOG, buildSkillTestTabUrl } from '../data/skillTestCatalog';
import {
  Search,
  X,
  Briefcase,
  ShieldCheck,
  Compass,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';

interface PageShortcut {
  id: AppView;
  label: string;
  subtitle: string;
}

const PAGE_SHORTCUTS: PageShortcut[] = [
  { id: 'home', label: 'Home Page', subtitle: 'Overview, categories, featured openings & spotlights' },
  { id: 'jobs', label: 'Find Jobs & Internships', subtitle: 'Filter, Split Preview & 3-job comparison' },
  { id: 'skills', label: 'Skill Hub & Assessments', subtitle: '40 proctored online skill tests & market demand' },
  { id: 'tools', label: 'Career Tools', subtitle: 'AI Career Coach, Mock Interview, Salary & ATS scanner' },
  { id: 'dashboard', label: 'Candidate Dashboard', subtitle: 'Profile strength, verified skills & 4-stage tracker' },
  { id: 'about', label: 'Project Architecture', subtitle: 'Explainable AI matching & engineering overview' },
  { id: 'admin', label: 'Admin Controls', subtitle: 'Manage postings, application statuses & candidates' },
];

export const QuickCommandModal: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    jobs,
    sessionToken,
    setActiveView,
    setSelectedJob,
  } = useJobContext();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [commandPaletteOpen]);

  const q = query.trim().toLowerCase();

  const matchedPages = useMemo(
    () =>
      PAGE_SHORTCUTS.filter(
        (p) =>
          !q ||
          p.label.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q)
      ).slice(0, 4),
    [q]
  );

  const matchedJobs = useMemo(
    () =>
      jobs
        .filter(
          (j) =>
            !q ||
            j.title.toLowerCase().includes(q) ||
            j.company.toLowerCase().includes(q) ||
            j.state.toLowerCase().includes(q) ||
            j.requiredSkills.some((s) => s.toLowerCase().includes(q))
        )
        .slice(0, 5),
    [jobs, q]
  );

  const matchedSkills = useMemo(
    () =>
      SKILL_TEST_CATALOG.filter(
        (s) => !q || s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
      ).slice(0, 4),
    [q]
  );

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Command Palette"
      data-testid="quick-command-modal"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="animate-modal-pop bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 bg-[#F6F8F7]">
          <Search className="w-4 h-4 text-emerald-700 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to pages, search 38+ jobs (Flutter, Node.js, Solar), or launch skill tests..."
            aria-label="Command palette search"
            data-testid="quick-command-input"
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label="Close quick search"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {/* Pages Section */}
          {matchedPages.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>Platform Pages</span>
              </div>
              <div className="space-y-1">
                {matchedPages.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => {
                      setActiveView(page.id);
                      setCommandPaletteOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="cursor-option option-interactive w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-left flex items-center justify-between gap-3 transition-colors group"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-900">
                        {page.label}
                      </div>
                      <div className="text-[11px] text-slate-500">{page.subtitle}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Jobs Section */}
          {matchedJobs.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Matching Job Openings</span>
              </div>
              <div className="space-y-1">
                {matchedJobs.map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    data-testid={`command-job-${job.id}`}
                    onClick={() => {
                      setCommandPaletteOpen(false);
                      setSelectedJob(job);
                    }}
                    className="cursor-inspect option-interactive w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-left flex items-center justify-between gap-3 transition-colors group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate group-hover:text-emerald-900">
                        {job.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {job.company} · {job.location}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-emerald-800 shrink-0 whitespace-nowrap">
                      {job.salary.replace(' per month', '/mo').replace(' LPA – ₹', '–₹')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Skill Tests Section */}
          {matchedSkills.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Proctored Skill Tests</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {matchedSkills.map((skill) => (
                  <a
                    key={skill.name}
                    href={buildSkillTestTabUrl(skill.name, sessionToken)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setCommandPaletteOpen(false)}
                    className="cursor-option option-interactive px-3 py-2 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/50 flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">{skill.name}</div>
                      <div className="text-[10px] text-slate-500">{skill.category}</div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {matchedPages.length === 0 && matchedJobs.length === 0 && matchedSkills.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-500">
              No matching pages, jobs, or skill tests found for &quot;{query}&quot;.
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Press Esc to close</span>
          <span className="font-mono">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
};
