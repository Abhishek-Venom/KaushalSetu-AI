import React, { useMemo, useState } from 'react';
import { useJobContext } from '../context/JobContext';
import careerCoachMentorImg from '../assets/images/career_coach_mentor_1795983433757.jpg';
import {
  askCareerCoach,
  runMockInterview,
  type CareerCoachResponse,
  type MockInterviewEvaluationResponse,
  type MockInterviewQuestionResponse,
} from '../utils/aiClient';
import { handleSpotlightMove } from '../utils/hoverSpotlight';
import { buildSkillTestTabUrl } from '../data/skillTestCatalog';
import {
  Sparkles,
  Bot,
  Mic,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  ExternalLink,
  RefreshCw,
  Award,
} from 'lucide-react';

const PRESET_COACH_QUESTIONS = [
  'How can I explain a non-metro B.Tech or Diploma degree confidently to a recruiter?',
  'Which 2 verified skills should I target next for a ₹3.5+ LPA remote fresher role?',
  'How do I build strong GitHub project proof from my district with limited bandwidth?',
  'Give me a 60-second fresher self-introduction script tailored to my background.',
];

export const AiCareerCoachPanel: React.FC = () => {
  const { jobs, currentUser, sessionToken } = useJobContext();
  const [mentorImgError, setMentorImgError] = useState(false);

  // Part A: Career Coach Q&A
  const [targetRole, setTargetRole] = useState<string>(jobs[0]?.title || 'Junior Frontend Developer');
  const [question, setQuestion] = useState<string>(PRESET_COACH_QUESTIONS[0]);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachResult, setCoachResult] = useState<CareerCoachResponse | null>(null);

  // Part B: Mock Interview Simulator
  const [interviewJobId, setInterviewJobId] = useState<string>(jobs[0]?.id || '');
  const selectedInterviewJob = useMemo(
    () => jobs.find((j) => j.id === interviewJobId) || jobs[0],
    [jobs, interviewJobId]
  );
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);
  const [interviewError, setInterviewError] = useState<string | null>(null);
  const [mockQuestion, setMockQuestion] = useState<MockInterviewQuestionResponse | null>(null);
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [mockEvaluation, setMockEvaluation] = useState<MockInterviewEvaluationResponse | null>(null);

  const handleAskCoach = async (e?: React.FormEvent, overrideQuestion?: string) => {
    if (e) e.preventDefault();
    const activeQuestion = (overrideQuestion ?? question).trim();
    if (!activeQuestion) return;

    setCoachLoading(true);
    setCoachError(null);

    const res = await askCareerCoach({
      question: activeQuestion,
      targetRole,
      state: currentUser?.state,
      district: currentUser?.district,
      education: currentUser?.education,
      verifiedSkills: currentUser?.skills,
    });

    setCoachLoading(false);
    if (!res.ok || !res.data) {
      setCoachError(res.error || 'Unable to generate AI career advice right now.');
      return;
    }
    setCoachResult(res.data);
  };

  const handleGenerateQuestion = async () => {
    if (!selectedInterviewJob) return;
    setInterviewLoading(true);
    setInterviewError(null);
    setMockEvaluation(null);
    setCandidateAnswer('');

    const res = await runMockInterview({
      action: 'generate-question',
      jobTitle: selectedInterviewJob.title,
      company: selectedInterviewJob.company,
      requiredSkills: selectedInterviewJob.requiredSkills,
      state: currentUser?.state,
      district: currentUser?.district,
    });

    setInterviewLoading(false);
    if (!res.ok || !res.data || res.data.mode !== 'question') {
      setInterviewError(res.error || 'Unable to generate a mock interview question.');
      return;
    }
    setMockQuestion(res.data);
  };

  const handleEvaluateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInterviewJob || !mockQuestion || !candidateAnswer.trim()) return;

    setEvalLoading(true);
    setInterviewError(null);

    const res = await runMockInterview({
      action: 'evaluate-answer',
      jobTitle: selectedInterviewJob.title,
      company: selectedInterviewJob.company,
      requiredSkills: selectedInterviewJob.requiredSkills,
      question: mockQuestion.question,
      candidateAnswer: candidateAnswer.trim(),
      state: currentUser?.state,
      district: currentUser?.district,
    });

    setEvalLoading(false);
    if (!res.ok || !res.data || res.data.mode !== 'evaluation') {
      setInterviewError(res.error || 'Unable to evaluate your answer.');
      return;
    }
    setMockEvaluation(res.data);
  };

  return (
    <div data-testid="tool-ai-coach" className="space-y-8 animate-view-enter">
      {/* Top Split: Editorial Mentor Banner + Grounded Career Coach Q&A */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mentor Showcase & Context Card */}
        <div
          onMouseMove={handleSpotlightMove}
          className="lg:col-span-4 hover-spotlight bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="relative h-52 bg-[#261812] overflow-hidden">
              {!mentorImgError ? (
                <img
                  src={careerCoachMentorImg}
                  alt="Indian career mentor guiding a young fresher graduate during a laptop interview preparation session"
                  referrerPolicy="no-referrer"
                  onError={() => setMentorImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#261812] via-[#3A241B] to-[#4D3023] flex flex-col items-center justify-center p-6 text-center text-white">
                  <Bot className="w-10 h-10 text-amber-400 mb-2" />
                  <span className="text-sm font-bold">KaushalSetu AI Mentor</span>
                  <span className="text-xs text-amber-100/80 mt-1">
                    Personalized fresher coaching &amp; mock interviews
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B110D]/90 via-[#1B110D]/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gemini AI Coach</span>
                </div>
                <div className="text-sm font-extrabold mt-0.5">
                  Personal Career &amp; Interview Mentor
                </div>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div className="text-xs font-bold text-slate-800">
                Active Grounding Context
              </div>
              <div className="rounded-xl bg-[#FAF6F2] border border-amber-200/80 p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Location</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {currentUser ? `${currentUser.district}, ${currentUser.state}` : 'Rural / Tier-2 India'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Qualification</span>
                  <span className="font-semibold text-slate-900 text-right truncate max-w-[180px]">
                    {currentUser?.education || 'Fresher Graduate / Diploma'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Verified Skills</span>
                  <span className="font-mono font-bold text-emerald-800">
                    {currentUser?.skills.length ? `${currentUser.skills.length} Verified` : '0 Verified Yet'}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Advice and interview feedback adapt to your district context, current verified badges, and target fresher openings.
              </p>
            </div>
          </div>

          <div className="px-5 pb-5">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Quick Coaching Prompts
            </div>
            <div className="space-y-1.5">
              {PRESET_COACH_QUESTIONS.slice(0, 3).map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setQuestion(preset);
                    void handleAskCoach(undefined, preset);
                  }}
                  className="cursor-option option-interactive w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-400 text-[11px] font-medium text-slate-700 hover:text-amber-950 transition-colors"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive AI Career Coach Q&A */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-5 relative z-10">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Bot className="w-5 h-5 text-amber-700" />
                  <span>Ask AI Career Coach</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Get actionable fresher roadmaps, self-introduction scripts, and rural-remote career guidance.
                </p>
              </div>
            </div>

            <form onSubmit={(e) => void handleAskCoach(e)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label htmlFor="ai-coach-role" className="block text-xs font-bold text-slate-700 mb-1">
                    Target Fresher Role
                  </label>
                  <select
                    id="ai-coach-role"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="cursor-option w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-amber-700 outline-none font-medium text-slate-900"
                  >
                    {jobs.slice(0, 18).map((j) => (
                      <option key={j.id} value={j.title}>
                        {j.title} ({j.company})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-7">
                  <label htmlFor="ai-coach-question" className="block text-xs font-bold text-slate-700 mb-1">
                    Your Career Question
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="ai-coach-question"
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask about portfolio projects, salary negotiation, or HR rounds..."
                      data-testid="ai-coach-question-input"
                      className="flex-1 px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-amber-700 outline-none text-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={coachLoading || !question.trim()}
                      data-testid="ai-coach-submit-btn"
                      className="cursor-ai btn-sheen px-4 py-2.5 bg-[#261812] hover:bg-[#3A241B] disabled:opacity-50 text-amber-300 font-bold text-xs rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      {coachLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>{coachLoading ? 'Thinking...' : 'Ask AI'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {coachError && (
              <div
                role="alert"
                data-testid="ai-coach-error"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">AI Coach Unavailable</div>
                  <div className="mt-0.5 text-rose-800">{coachError}</div>
                </div>
              </div>
            )}

            {coachResult ? (
              <div
                data-testid="ai-coach-result"
                className="p-5 rounded-xl bg-[#FAF6F2] border border-amber-200/80 space-y-4"
              >
                <div>
                  <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                    Personalized Coaching Summary
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed mt-1">
                    {coachResult.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                    <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Action Plan</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {coachResult.actionSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono font-bold text-amber-700">{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-600" />
                      <span>Ready-to-Use Pitch / Sample Answer</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed italic">
                      &ldquo;{coachResult.sampleAnswer}&rdquo;
                    </p>
                  </div>
                </div>

                {coachResult.recommendedSkills.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-bold text-slate-600">
                      Verify Next on KaushalSetu:
                    </span>
                    {coachResult.recommendedSkills.map((sk) => (
                      <a
                        key={sk}
                        href={buildSkillTestTabUrl(sk, sessionToken)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cursor-option option-interactive px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-500 text-xs font-semibold text-emerald-900 inline-flex items-center gap-1"
                      >
                        <span>{sk}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-5 rounded-xl border border-dashed border-amber-200 bg-[#FAF6F2]/70 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      Ready to Coach Your Next Career Step
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Pick a target role above or click any quick prompt on the left, then click <strong className="text-slate-900">Ask AI</strong> to generate a tailored fresher plan.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1">
                    <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>3-Step Plan</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Concrete action steps sized for campus &amp; district freshers.
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Spoken Script</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Ready-to-use recruiter intro or HR interview answer.
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1">
                    <div className="font-bold text-amber-900 flex items-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Skill Test Links</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Direct links to proctored assessments that raise your match score.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Section: Interactive Mock Interview Simulator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 uppercase tracking-wider">
              <Mic className="w-3.5 h-3.5" />
              <span>AI Mock Interview Simulator</span>
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
              Practice Role-Specific Interview Questions &amp; Get Live Scoring
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedInterviewJob?.id || ''}
              onChange={(e) => {
                setInterviewJobId(e.target.value);
                setMockQuestion(null);
                setMockEvaluation(null);
                setInterviewError(null);
              }}
              aria-label="Select job for mock interview"
              className="cursor-option p-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-amber-700 outline-none font-medium text-slate-900 max-w-xs"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} — {j.company}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void handleGenerateQuestion()}
              disabled={interviewLoading || !selectedInterviewJob}
              data-testid="ai-mock-generate-btn"
              className="cursor-ai btn-sheen px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
            >
              {interviewLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>{mockQuestion ? 'New Question' : 'Generate Question'}</span>
            </button>
          </div>
        </div>

        {interviewError && (
          <div
            role="alert"
            data-testid="ai-mock-error"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Mock Interview Error</div>
              <div className="mt-0.5 text-rose-800">{interviewError}</div>
            </div>
          </div>
        )}

        {mockQuestion ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <div className="p-4 rounded-xl bg-[#FAF6F2] border border-amber-200 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                  <span>Interviewer Prompt</span>
                  <span className="font-mono text-emerald-800">{mockQuestion.focusSkill}</span>
                </div>
                <p className="text-sm font-bold text-slate-900 leading-relaxed">
                  {mockQuestion.question}
                </p>
                <div className="text-xs text-slate-600 pt-1 flex items-start gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>Hint: {mockQuestion.hint}</span>
                </div>
              </div>

              <form onSubmit={(e) => void handleEvaluateAnswer(e)} className="space-y-3">
                <label htmlFor="mock-answer-input" className="block text-xs font-bold text-slate-700">
                  Your Spoken / Written Answer
                </label>
                <textarea
                  id="mock-answer-input"
                  rows={5}
                  value={candidateAnswer}
                  onChange={(e) => setCandidateAnswer(e.target.value)}
                  placeholder="Write how you would explain your approach clearly in an interview..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-amber-700 outline-none resize-none"
                />
                <button
                  type="submit"
                  disabled={evalLoading || !candidateAnswer.trim()}
                  data-testid="ai-mock-evaluate-btn"
                  className="cursor-ai btn-sheen px-5 py-2.5 bg-[#0B2620] hover:bg-[#144238] disabled:opacity-50 text-amber-300 font-bold text-xs rounded-xl inline-flex items-center gap-2 transition-colors"
                >
                  {evalLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Award className="w-4 h-4" />
                  )}
                  <span>{evalLoading ? 'Evaluating Answer...' : 'Evaluate My Answer'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-6">
              {mockEvaluation ? (
                <div
                  data-testid="ai-mock-evaluation"
                  className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 h-full"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div>
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        AI Interview Feedback
                      </div>
                      <div className="text-sm font-extrabold text-slate-900">
                        Scorecard &amp; Model Response
                      </div>
                    </div>
                    <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-800">
                      {mockEvaluation.scoreOutOf10}/10
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1.5">
                      <div className="font-bold text-emerald-900">Strengths</div>
                      <ul className="space-y-1 text-emerald-950">
                        {mockEvaluation.strengths.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 space-y-1.5">
                      <div className="font-bold text-amber-950">To Improve</div>
                      <ul className="space-y-1 text-amber-950">
                        {mockEvaluation.improvements.map((imp, i) => (
                          <li key={i}>• {imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs space-y-1">
                    <div className="font-bold text-slate-800">Strong Fresher Model Answer</div>
                    <p className="text-slate-600 leading-relaxed">{mockEvaluation.modelAnswer}</p>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 h-full flex flex-col items-center justify-center text-center space-y-2">
                  <Award className="w-7 h-7 text-amber-600" />
                  <div className="text-xs font-bold text-slate-800">
                    Answer the Prompt to Receive Your Score
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm">
                    Type your response on the left and click <strong>Evaluate My Answer</strong> to get specific strengths, gaps, and a model fresher response.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-600">
            Select a job role above and click <strong className="text-slate-900">Generate Question</strong> to start a simulated technical or practical interview round.
          </div>
        )}
      </div>
    </div>
  );
};
