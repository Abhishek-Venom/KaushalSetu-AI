import React, { useMemo, useState } from 'react';
import { useJobContext } from '../context/JobContext';
import { calculateSkillMatch } from '../utils/skillMatcher';
import { handleSpotlightMove } from '../utils/hoverSpotlight';
import proctoredSuccessImg from '../assets/images/proctored_badge_success_1795983432583.jpg';
import { Cpu, ArrowRight, CheckCircle2, AlertCircle, Sparkles, Sliders } from 'lucide-react';

const SIMULATOR_SKILLS = [
  'HTML5 & CSS3',
  'JavaScript',
  'React',
  'Git & GitHub',
  'REST APIs',
  'SQL',
  'Python',
];

const SAMPLE_ROLE = {
  title: 'Junior Web Developer (Fresher)',
  company: 'GraminTech Solutions',
  location: 'Patna / Gaya, Bihar (Hybrid)',
  required: ['HTML5 & CSS3', 'JavaScript', 'React', 'Git & GitHub'],
  preferred: ['REST APIs', 'SQL'],
};

export const AIExplainerSection: React.FC = () => {
  const { setActiveView } = useJobContext();
  const [simulatedSkills, setSimulatedSkills] = useState<string[]>(['HTML5 & CSS3', 'JavaScript']);
  const [imgError, setImgError] = useState(false);

  const toggleSkill = (skill: string) => {
    setSimulatedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const simMatch = useMemo(
    () => calculateSkillMatch(simulatedSkills, SAMPLE_ROLE.required, SAMPLE_ROLE.preferred),
    [simulatedSkills]
  );

  return (
    <section className="py-16 bg-[#0B2620] text-white border-b border-[#1A433A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-semibold mb-3">
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <span>Explainable Recommendation Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
            How KaushalSetu AI Recommends Jobs for Rural Youth
          </h2>
          <p className="text-sm text-[#CBE3DC] mt-2 leading-relaxed">
            Unlike traditional job portals that filter by college tier, our engine computes a live, transparent skill score and pairs every gap with free certification modules.
          </p>
        </div>

        {/* Interactive Live Match Simulator + Editorial Visual */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Skill-to-Job Simulator */}
          <div
            data-testid="ai-explainer-simulator"
            className="lg:col-span-7 bg-[#10352D] border border-[#23594D] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xl"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Interactive AI Match Simulator</span>
                  </span>
                  <h3 className="text-lg font-extrabold text-white mt-0.5">
                    Try Toggling Verified Skills Below
                  </h3>
                </div>
                <div className="text-right bg-[#0B2620] px-4 py-2 rounded-xl border border-[#23594D]">
                  <div
                    data-testid="simulator-score-display"
                    className="text-2xl font-extrabold text-amber-400 font-mono tabular-nums"
                  >
                    {simMatch.score}%
                  </div>
                  <div className="text-[10px] text-[#A8CBC2]">Live Compatibility</div>
                </div>
              </div>

              <div className="text-xs text-[#D5E9E3]">
                Simulated Opening: <strong className="text-white">{SAMPLE_ROLE.title}</strong> · {SAMPLE_ROLE.company} ({SAMPLE_ROLE.location})
              </div>

              {/* Interactive Skill Toggle Options */}
              <div className="flex flex-wrap gap-2">
                {SIMULATOR_SKILLS.map((skill) => {
                  const active = simulatedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      data-testid={`sim-skill-${skill}`}
                      className={`cursor-option option-interactive px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-amber-400 border-amber-300 text-[#0B2620] shadow-sm'
                          : 'bg-[#0B2620]/80 border-[#23594D] text-[#CBE3DC] hover:border-amber-400/70 hover:text-white'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {skill}
                    </button>
                  );
                })}
              </div>

              {/* Match Progress Bar */}
              <div className="w-full h-2.5 bg-[#0B2620] rounded-full overflow-hidden border border-[#1E5045]">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-amber-300 rounded-full transition-all duration-300"
                  style={{ width: `${simMatch.score}%` }}
                />
              </div>

              {/* Matched vs Missing Diagnostic */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#0B2620]/85 border border-[#1E5045] rounded-xl p-3.5 space-y-1.5">
                  <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Matched Skills ({simMatch.matchedSkills.length})</span>
                  </div>
                  <p className="text-[11px] text-[#CBE3DC] leading-relaxed">
                    {simMatch.matchedSkills.length > 0
                      ? simMatch.matchedSkills.join(', ')
                      : 'Click any skill chip above to simulate.'}
                  </p>
                </div>

                <div className="bg-[#0B2620]/85 border border-[#1E5045] rounded-xl p-3.5 space-y-1.5">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Skill Gap to Bridge ({simMatch.missingSkills.length})</span>
                  </div>
                  <p className="text-[11px] text-[#CBE3DC] leading-relaxed">
                    {simMatch.missingSkills.length > 0
                      ? simMatch.missingSkills.join(', ')
                      : 'Zero gaps! Candidate is fully ready for interview.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1E5045] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A8CBC2]">
              <span>Weighted formula: 80% core required skills + 20% preferred stack</span>
              <button
                type="button"
                onClick={() => {
                  setActiveView('tools');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="cursor-ai text-amber-300 hover:text-amber-200 font-bold inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Try Live AI Career Coach →</span>
              </button>
            </div>
          </div>

          {/* Documentary Visual Card */}
          <div
            onMouseMove={handleSpotlightMove}
            className="lg:col-span-5 hover-spotlight hover-spotlight-dark relative rounded-2xl overflow-hidden border border-[#23594D] bg-[#0F322A] min-h-[280px] flex flex-col justify-end shadow-xl group"
          >
            {!imgError ? (
              <img
                src={proctoredSuccessImg}
                alt="Young Indian graduate reviewing verified skill readiness portfolio and score breakdown"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#144238] to-[#0B2620]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2620] via-[#0B2620]/65 to-transparent pointer-events-none" />
            <div className="relative z-10 p-6 space-y-2">
              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                Proof Over Pedigree
              </span>
              <h3 className="text-xl font-extrabold text-white leading-snug text-balance">
                Every Skill Badge Is Proctored &amp; Auditable
              </h3>
              <p className="text-xs text-[#D5E9E3] leading-relaxed">
                Employers see objective skill readiness scores earned through 10-minute tab-proctored online exams—never self-typed claims.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Skill Profile Mapping',
              desc: 'We normalize regional technical terms, ITI trade certifications, diploma courses, and practical project skills into a unified skill taxonomy.',
              tag: 'Supports vernacular backgrounds',
            },
            {
              step: '02',
              title: 'Transparent Match Score',
              desc: 'Every job card shows a real-time match percentage (0–100%) calculated by comparing your profile skills against verified job requirements.',
              tag: 'Zero black-box obscurity',
            },
            {
              step: '03',
              title: 'Skill-Gap Diagnostic',
              desc: 'Candidates instantly see what skills they already have (green) and what missing skills (amber) are keeping them from higher-paying roles.',
              tag: 'Clear diagnostic feedback',
            },
            {
              step: '04',
              title: 'Free Bridge Courses',
              desc: 'Direct curation of zero-cost government training programs (PMKVY, SWAYAM, IIT Spoken Tutorial) to close candidate skill gaps in 2-4 weeks.',
              tag: 'No expensive bootcamps required',
            },
          ].map((card) => (
            <div
              key={card.step}
              onMouseMove={handleSpotlightMove}
              className="hover-spotlight hover-spotlight-dark option-interactive cursor-option bg-[#11352D] border border-[#1E5045] hover:border-amber-400/70 rounded-xl p-5 flex flex-col justify-between group"
            >
              <div className="relative z-10">
                <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 group-hover:bg-amber-400 group-hover:text-[#0B2620] transition-colors flex items-center justify-center font-mono font-bold text-sm mb-4">
                  {card.step}
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{card.title}</h3>
                <p className="text-xs text-[#CBE3DC] leading-relaxed">{card.desc}</p>
              </div>
              <div className="relative z-10 mt-4 pt-3 border-t border-[#1E5045] text-[11px] text-amber-300 font-medium">
                {card.tag}
              </div>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#144238] via-[#11352D] to-[#0E2B24] border border-amber-400/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-base font-semibold text-white">
              Want to see your personalized AI match score?
            </h4>
            <p className="text-xs text-[#CBE3DC] mt-1">
              Sign up with your Indian State, District, and resume, then pass proctored skill tests to unlock verified matches.
            </p>
          </div>
          <button
            onClick={() => {
              setActiveView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-sheen cursor-option px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#0B2620] font-bold text-xs rounded-xl transition-colors whitespace-nowrap flex items-center gap-2 shadow"
          >
            <span>Open Candidate Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
