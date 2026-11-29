import React from 'react';
import { useJobContext } from '../context/JobContext';
import { getPageTheme } from '../utils/pageTheme';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { activeView, setActiveView } = useJobContext();
  const theme = getPageTheme(activeView);

  const handleNav = (view: 'home' | 'jobs' | 'skills' | 'tools' | 'dashboard' | 'about' | 'admin') => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={`${theme.footerClass} border-t text-xs transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <span className="text-lg font-bold text-white tracking-tight">
                KaushalSetu <span className="text-amber-400">AI</span>
              </span>
            </div>
            <p className="text-xs text-[#A8CBC2] font-medium">
              Bridge Your Skills to Your Future.
            </p>
            <p className="text-xs text-[#95BCB2] max-w-md leading-relaxed">
              An intelligent, transparent skill-matching engine built to empower rural Indian youth, ITI holders, and college graduates with verified career pathways and free government skilling roadmaps.
            </p>
            <div className="pt-2 text-[11px] text-amber-400 font-medium">
              B.Tech CSE Final Year Major Project
            </div>
          </div>

          {/* Quick Platform Navigation */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Platform Navigation</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => handleNav('home')}
                  className="text-[#A8CBC2] hover:text-amber-300 transition-colors"
                >
                  Home Page
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('jobs')}
                  className="text-[#A8CBC2] hover:text-amber-300 transition-colors"
                >
                  Find Jobs & Internships
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('skills')}
                  className="text-[#A8CBC2] hover:text-amber-300 transition-colors"
                >
                  Skill Hub &amp; Assessments
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('tools')}
                  className="text-[#A8CBC2] hover:text-amber-300 transition-colors"
                >
                  Career Tools &amp; Salary Estimator
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('dashboard')}
                  className="text-[#A8CBC2] hover:text-amber-300 transition-colors"
                >
                  Candidate Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('about')}
                  className="text-[#A8CBC2] hover:text-amber-300 transition-colors"
                >
                  Project Architecture
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('admin')}
                  className="text-amber-300 hover:text-amber-200 transition-colors font-semibold"
                >
                  Admin Controls
                </button>
              </li>
            </ul>
          </div>

          {/* Government Skilling Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Free Skilling Portals</h4>
            <ul className="space-y-2 text-[#A8CBC2]">
              <li>
                <a
                  href="https://www.skillindiadigital.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-300 transition-colors"
                >
                  Skill India Digital (NSDC)
                </a>
              </li>
              <li>
                <a
                  href="https://swayam.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-300 transition-colors"
                >
                  SWAYAM Central Portal
                </a>
              </li>
              <li>
                <a
                  href="https://spoken-tutorial.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-300 transition-colors"
                >
                  Spoken Tutorial (IIT Bombay)
                </a>
              </li>
              <li>
                <a
                  href="https://www.pmkvyofficial.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-300 transition-colors"
                >
                  PMKVY 4.0 Skilling Scheme
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-[#1A433A] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#7FA69C]">
          <div>
            © {new Date().getFullYear()} KaushalSetu AI · B.Tech CSE Major Project Demonstration.
          </div>
          <div className="flex items-center gap-1">
            <span>Built with React, TypeScript & Tailwind CSS for Rural Youth Empowerment</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
