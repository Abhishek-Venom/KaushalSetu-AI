export interface CareerCoachResponse {
  summary: string;
  actionSteps: string[];
  sampleAnswer: string;
  recommendedSkills: string[];
}

export interface MockInterviewQuestionResponse {
  mode: 'question';
  question: string;
  focusSkill: string;
  hint: string;
}

export interface MockInterviewEvaluationResponse {
  mode: 'evaluation';
  scoreOutOf10: number;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
}

export interface BridgeRoadmapResponse {
  projectTitle: string;
  projectBrief: string;
  weeklyPlan: string[];
  interviewTip: string;
}

interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function postAiJson<T>(url: string, payload: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'KaushalSetu',
      },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: typeof data.error === 'string' ? data.error : 'Unable to reach AI Coach right now.',
      };
    }
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, error: 'Network error communicating with AI server.' };
  }
}

export function askCareerCoach(payload: {
  question: string;
  targetRole?: string;
  state?: string;
  district?: string;
  education?: string;
  verifiedSkills?: string[];
  jobTitle?: string;
  company?: string;
}) {
  return postAiJson<CareerCoachResponse>('/api/ai/career-coach', payload);
}

export function runMockInterview(payload: {
  action: 'generate-question' | 'evaluate-answer';
  jobTitle: string;
  company?: string;
  requiredSkills?: string[];
  question?: string;
  candidateAnswer?: string;
  state?: string;
  district?: string;
}) {
  return postAiJson<MockInterviewQuestionResponse | MockInterviewEvaluationResponse>(
    '/api/ai/mock-interview',
    payload
  );
}

export function generateAiCoverNote(payload: {
  candidateName?: string;
  state?: string;
  district?: string;
  education?: string;
  verifiedSkills?: string[];
  availability?: string;
  workPreference?: string;
  jobTitle: string;
  company: string;
  requiredSkills?: string[];
}) {
  return postAiJson<{ coverNote: string }>('/api/ai/cover-note', payload);
}

export function generateAiBridgeRoadmap(payload: {
  targetRole: string;
  acquiredSkills?: string[];
  missingSkills?: string[];
  state?: string;
  district?: string;
}) {
  return postAiJson<BridgeRoadmapResponse>('/api/ai/roadmap', payload);
}
