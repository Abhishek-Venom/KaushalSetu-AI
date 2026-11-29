import React, { useState } from 'react';
import { useJobContext } from '../context/JobContext';
import { BrandLogo } from './BrandLogo';
import heroYouthImg from '../assets/images/hero_rural_youth_1795893647396.jpg';
import { GraduationCap, Code2, Database, ShieldCheck, ArrowRight } from 'lucide-react';

export const AboutProjectView: React.FC = () => {
  const { setActiveView } = useJobContext();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Olive Bronze Header Hero */}
        <div className="relative bg-gradient-to-br from-[#1C2A1A] via-[#263B23] to-[#2F4A2B] text-white rounded-2xl p-6 sm:p-8 border border-[#3B5936] shadow-md overflow-hidden">
          <div className="hero-mesh-grid hero-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch relative z-10">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-semibold mb-3 self-start">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>B.Tech CSE Major Project (Final Year)</span>
              </div>

              <div className="flex items-center gap-3.5">
                <BrandLogo size="lg" />
                <div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                    KaushalSetu <span className="text-amber-400">AI</span>
                  </h1>
                  <p className="text-amber-300 font-medium text-xs sm:text-sm mt-0.5">
                    Bridge Your Skills to Your Future
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#CBE3DC] mt-4 leading-relaxed">
                In India, millions of aspiring engineering, diploma, and degree students in Tier-2, Tier-3, and rural districts face a critical employability bottleneck. While job opportunities exist in IT, digital governance, fintech, and renewable energy, standard recruitment portals filter candidates based on college tier rather than granular skill proficiency. KaushalSetu AI resolves this through transparent skill mapping, instant skill-gap diagnostics, and free bridge learning modules.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="h-56 lg:h-full rounded-xl overflow-hidden border border-[#23594D] bg-[#11352D]">
                {!imgError ? (
                  <img
                    src={heroYouthImg}
                    alt="Rural Indian engineering students collaborating on technology project"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#A8CBC2] text-xs p-4 text-center">
                    Empowering Rural &amp; Tier-2 Engineering Graduates
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="card-lift bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-lime-50 text-lime-800 flex items-center justify-center mb-3">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">Algorithmic Skill Matching</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Calculates real-time compatibility scores by comparing candidate skills against recruiter specifications, eliminating subjective filtering.
            </p>
          </div>

          <div className="card-lift bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-lime-50 text-lime-800 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">Transparent Skill Gap Diagnostic</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Provides candidate clarity on exact missing competencies and maps them directly to free government certification programs (PMKVY & SWAYAM).
            </p>
          </div>

          <div className="card-lift bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-lime-50 text-lime-800 flex items-center justify-center mb-3">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">Rural-Friendly Verified Jobs</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Features 38+ verified fresher roles and internships from startups and organizations actively recruiting outside metro centers.
            </p>
          </div>
        </div>

        {/* Architecture & Methodology */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">System Architecture & Engineering Methodology</h2>
          <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <p>
              1. <strong>Frontend Presentation Layer:</strong> Built with React 19, TypeScript, and modern Tailwind CSS. Follows clean accessibility principles and responsive design suitable for entry-level mobile devices.
            </p>
            <p>
              2. <strong>Backend Persistence &amp; Authentication:</strong> Powered by an Express API server (<code>server.ts</code> &amp; <code>server/store.ts</code>) with scrypt password hashing, CAPTCHA verification, 30-minute session expiry, and persistent database storage for candidate Sign Up (including all Indian States &amp; Districts), Sign In, resumes, saved jobs, and applications.
            </p>
            <p>
              3. <strong>Skill Matcher & Recommendation Engine:</strong> Encapsulated in <code>src/utils/skillMatcher.ts</code> with 100% unit test coverage via Node.js native test runner (<code>node:test</code>). Supports skill normalization, alias equivalencies, and weighted scoring.
            </p>
            <p>
              4. <strong>Future Extension Readiness:</strong> Structured modularly to connect with real backend databases (PostgreSQL/Cloud SQL or Firestore) and LLM-powered resume parsing via Google Gemini API.
            </p>
          </div>
        </div>

        {/* Call to action */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-emerald-950">Ready to test the platform in action?</h3>
            <p className="text-xs text-emerald-800 mt-0.5">
              Explore 18+ fresher jobs, test skill filters, and apply with your saved candidate profile.
            </p>
          </div>
          <button
            onClick={() => setActiveView('jobs')}
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Explore Jobs Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
