import React, { useState } from 'react';
import { useJobContext } from '../context/JobContext';
import remoteDevImg from '../assets/images/remote_village_developer_1795897739433.jpg';
import interviewSuccessImg from '../assets/images/interview_career_success_1795897739731.jpg';
import { ArrowRight, Laptop, Award, Quote, MapPin } from 'lucide-react';

const CANDIDATE_STORIES = [
  {
    name: 'Priya Singh',
    region: 'Muzaffarpur, Bihar',
    role: 'Frontend Developer Intern · Infosys Springboard',
    before: 'B.Tech CSE final-year student with zero city internship exposure',
    outcome: 'Verified HTML5, JS & React via proctored tests and secured ₹18,000/mo remote stipend.',
  },
  {
    name: 'Rohan Deshmukh',
    region: 'Nashik, Maharashtra',
    role: 'Drone Pilot & Precision Agri-Surveyor · KisanWing',
    before: 'Diploma graduate seeking technical field engineering near home taluka',
    outcome: 'Passed GPS & GIS Mapping assessment and joined at ₹3.2 LPA with DGCA pilot sponsorship.',
  },
  {
    name: 'Meenakshi Sundaram',
    region: 'Coimbatore, Tamil Nadu',
    role: 'EV Charging Junior Technician · VidyutPath',
    before: 'ITI Electrician looking for clean-energy career stability',
    outcome: 'Completed Electrical Circuitry assessment and placed on solar-assisted highway charging hubs.',
  },
];

export const SuccessStoriesSection: React.FC = () => {
  const { updateFilters, setActiveView } = useJobContext();
  const [remoteImgFailed, setRemoteImgFailed] = useState(false);
  const [interviewImgFailed, setInterviewImgFailed] = useState(false);

  return (
    <section className="py-14 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Two Editorial Showcase Spotlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Work From Village Remote Spotlight */}
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-slate-200 bg-[#0B2620] min-h-[300px] flex flex-col justify-end">
            {!remoteImgFailed ? (
              <img
                src={remoteDevImg}
                alt="Young Indian graduate coding remotely from a sunlit hometown courtyard"
                referrerPolicy="no-referrer"
                onError={() => setRemoteImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#123B32] to-[#0B2620]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2620] via-[#0B2620]/80 to-[#0B2620]/20" />

            <div className="relative z-10 p-6 sm:p-7 text-white max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-2">
                <Laptop className="w-4 h-4" />
                <span>Work From Village · Pan-India Remote Hubs</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-balance">
                Build Software Careers Without Leaving Your Hometown
              </h2>
              <p className="text-xs sm:text-sm text-[#D5E9E3] mt-2 leading-relaxed">
                Explore remote React, TypeScript, Data Analytics, and Mentorship internships offering internet stipends and Pre-Placement Offers.
              </p>
              <button
                type="button"
                onClick={() => {
                  updateFilters({ workMode: 'Remote' });
                  setActiveView('jobs');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="mt-4 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#0B2620] font-bold text-xs rounded-xl inline-flex items-center gap-1.5 transition-colors shadow"
              >
                <span>Browse Remote &amp; Village-Friendly Roles</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Verified Skill Credential Spotlight */}
          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 bg-[#0B2620] min-h-[300px] flex flex-col justify-end">
            {!interviewImgFailed ? (
              <img
                src={interviewSuccessImg}
                alt="Confident Indian graduate smiling during technical interview preparation"
                referrerPolicy="no-referrer"
                onError={() => setInterviewImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#144238] to-[#0B2620]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2620] via-[#0B2620]/80 to-[#0B2620]/20" />

            <div className="relative z-10 p-6 sm:p-7 text-white">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-2">
                <Award className="w-4 h-4" />
                <span>Proctored Skill Proof</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold leading-tight text-balance">
                Stand Out with Verified Skill Assessments
              </h3>
              <p className="text-xs text-[#D5E9E3] mt-2 leading-relaxed">
                Pass 10-minute online tests to prove hands-on readiness directly to recruiters — regardless of college tier.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveView('dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="mt-4 px-4 py-2.5 bg-white hover:bg-slate-100 text-[#0B2620] font-bold text-xs rounded-xl inline-flex items-center gap-1.5 transition-colors shadow"
              >
                <span>Take a Skill Test on Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 3 Attributable Candidate Outcomes */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                Verified Pathways in Action
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                How Rural Graduates Turn Verified Skills into Offers
              </h3>
            </div>
            <span className="text-xs text-slate-500">Representative candidate progression stories</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CANDIDATE_STORIES.map((story) => (
              <div
                key={story.name}
                className="p-5 rounded-xl border border-slate-200 bg-[#F6F8F7] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <Quote className="w-5 h-5 text-emerald-700/60" />
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-800">Starting point:</span> {story.before}
                  </p>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed">
                    {story.outcome}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80">
                  <div className="text-sm font-bold text-slate-900">{story.name}</div>
                  <div className="text-[11px] text-emerald-800 font-semibold mt-0.5">{story.role}</div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{story.region}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
