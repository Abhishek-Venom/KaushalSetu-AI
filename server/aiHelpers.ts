import type { UserProfile } from '../src/types/index.ts';

export class AiServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 502, code = 'AI_UPSTREAM_ERROR') {
    super(message);
    this.name = 'AiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface CareerCoachRequestInput {
  question: string;
  targetRole?: string;
  state?: string;
  district?: string;
  education?: string;
  verifiedSkills?: string[];
  jobTitle?: string;
  company?: string;
}

export interface MockInterviewRequestInput {
  action: 'generate-question' | 'evaluate-answer';
  jobTitle: string;
  company?: string;
  requiredSkills?: string[];
  question?: string;
  candidateAnswer?: string;
  state?: string;
  district?: string;
}

export interface CoverNoteRequestInput {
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
}

export interface RoadmapRequestInput {
  targetRole: string;
  acquiredSkills?: string[];
  missingSkills?: string[];
  state?: string;
  district?: string;
}

export function isConfiguredGeminiApiKey(rawKey: string | undefined): rawKey is string {
  if (!rawKey) return false;
  const trimmed = rawKey.trim();
  if (!trimmed) return false;
  if (trimmed === 'MY_GEMINI_API_KEY' || trimmed === 'YOUR_GEMINI_API_KEY') return false;
  return trimmed.length >= 12;
}

export function mergeUserContext<T extends { state?: string; district?: string; education?: string; verifiedSkills?: string[] }>(
  input: T,
  authUser?: UserProfile
): T {
  if (!authUser) return input;
  return {
    ...input,
    state: input.state?.trim() || authUser.state,
    district: input.district?.trim() || authUser.district,
    education: input.education?.trim() || authUser.education,
    verifiedSkills:
      Array.isArray(input.verifiedSkills) && input.verifiedSkills.length > 0
        ? input.verifiedSkills
        : authUser.skills,
  };
}

export function validateCareerCoachInput(raw: unknown): CareerCoachRequestInput {
  const body = (raw || {}) as Record<string, unknown>;
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (question.length < 4 || question.length > 800) {
    throw new AiServiceError('Please enter a career question between 4 and 800 characters.', 400, 'INVALID_INPUT');
  }
  return {
    question,
    targetRole: typeof body.targetRole === 'string' ? body.targetRole.trim().slice(0, 120) : undefined,
    state: typeof body.state === 'string' ? body.state.trim().slice(0, 80) : undefined,
    district: typeof body.district === 'string' ? body.district.trim().slice(0, 80) : undefined,
    education: typeof body.education === 'string' ? body.education.trim().slice(0, 120) : undefined,
    verifiedSkills: Array.isArray(body.verifiedSkills)
      ? body.verifiedSkills.filter((s): s is string => typeof s === 'string').slice(0, 20)
      : [],
    jobTitle: typeof body.jobTitle === 'string' ? body.jobTitle.trim().slice(0, 120) : undefined,
    company: typeof body.company === 'string' ? body.company.trim().slice(0, 120) : undefined,
  };
}

export function validateMockInterviewInput(raw: unknown): MockInterviewRequestInput {
  const body = (raw || {}) as Record<string, unknown>;
  const action = body.action === 'evaluate-answer' ? 'evaluate-answer' : 'generate-question';
  const jobTitle = typeof body.jobTitle === 'string' ? body.jobTitle.trim() : '';
  if (!jobTitle) {
    throw new AiServiceError('Please select a target job role for mock interview practice.', 400, 'INVALID_INPUT');
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  const candidateAnswer = typeof body.candidateAnswer === 'string' ? body.candidateAnswer.trim() : '';
  if (action === 'evaluate-answer') {
    if (!question) {
      throw new AiServiceError('Interview question is missing.', 400, 'INVALID_INPUT');
    }
    if (candidateAnswer.length < 10 || candidateAnswer.length > 2000) {
      throw new AiServiceError('Please write an answer of at least 10 characters so AI Coach can evaluate it.', 400, 'INVALID_INPUT');
    }
  }

  return {
    action,
    jobTitle: jobTitle.slice(0, 120),
    company: typeof body.company === 'string' ? body.company.trim().slice(0, 120) : undefined,
    requiredSkills: Array.isArray(body.requiredSkills)
      ? body.requiredSkills.filter((s): s is string => typeof s === 'string').slice(0, 12)
      : [],
    question: question.slice(0, 500),
    candidateAnswer: candidateAnswer.slice(0, 2000),
    state: typeof body.state === 'string' ? body.state.trim().slice(0, 80) : undefined,
    district: typeof body.district === 'string' ? body.district.trim().slice(0, 80) : undefined,
  };
}

export function validateCoverNoteInput(raw: unknown): CoverNoteRequestInput {
  const body = (raw || {}) as Record<string, unknown>;
  const jobTitle = typeof body.jobTitle === 'string' ? body.jobTitle.trim() : '';
  const company = typeof body.company === 'string' ? body.company.trim() : '';
  if (!jobTitle || !company) {
    throw new AiServiceError('Job title and company name are required to tailor a pitch.', 400, 'INVALID_INPUT');
  }

  return {
    candidateName: typeof body.candidateName === 'string' ? body.candidateName.trim().slice(0, 80) : undefined,
    state: typeof body.state === 'string' ? body.state.trim().slice(0, 80) : undefined,
    district: typeof body.district === 'string' ? body.district.trim().slice(0, 80) : undefined,
    education: typeof body.education === 'string' ? body.education.trim().slice(0, 120) : undefined,
    verifiedSkills: Array.isArray(body.verifiedSkills)
      ? body.verifiedSkills.filter((s): s is string => typeof s === 'string').slice(0, 20)
      : [],
    availability: typeof body.availability === 'string' ? body.availability.trim().slice(0, 60) : undefined,
    workPreference: typeof body.workPreference === 'string' ? body.workPreference.trim().slice(0, 60) : undefined,
    jobTitle: jobTitle.slice(0, 120),
    company: company.slice(0, 120),
    requiredSkills: Array.isArray(body.requiredSkills)
      ? body.requiredSkills.filter((s): s is string => typeof s === 'string').slice(0, 12)
      : [],
  };
}

export function validateRoadmapInput(raw: unknown): RoadmapRequestInput {
  const body = (raw || {}) as Record<string, unknown>;
  const targetRole = typeof body.targetRole === 'string' ? body.targetRole.trim() : '';
  if (!targetRole) {
    throw new AiServiceError('Target career role is required to build a skill roadmap.', 400, 'INVALID_INPUT');
  }
  return {
    targetRole: targetRole.slice(0, 120),
    acquiredSkills: Array.isArray(body.acquiredSkills)
      ? body.acquiredSkills.filter((s): s is string => typeof s === 'string').slice(0, 20)
      : [],
    missingSkills: Array.isArray(body.missingSkills)
      ? body.missingSkills.filter((s): s is string => typeof s === 'string').slice(0, 12)
      : [],
    state: typeof body.state === 'string' ? body.state.trim().slice(0, 80) : undefined,
    district: typeof body.district === 'string' ? body.district.trim().slice(0, 80) : undefined,
  };
}

export function buildCareerCoachPrompt(input: CareerCoachRequestInput): string {
  const locationText =
    input.district && input.state ? `${input.district}, ${input.state}` : input.state || 'Rural / Tier-2 India';
  const skillsText =
    input.verifiedSkills && input.verifiedSkills.length > 0
      ? input.verifiedSkills.join(', ')
      : 'No test-verified skills added yet';

  return [
    `Candidate Profile Context:`,
    `- Location: ${locationText}`,
    `- Education: ${input.education || 'Engineering / Diploma / Graduate Fresher'}`,
    `- Target Role: ${input.targetRole || 'Entry-Level Fresher Role'}`,
    `- Test-Verified Skills: ${skillsText}`,
    input.jobTitle ? `- Specific Opening: ${input.jobTitle}${input.company ? ` at ${input.company}` : ''}` : '',
    ``,
    `Candidate Question: "${input.question}"`,
    ``,
    `Respond in clear, encouraging, practical English suitable for Indian Tier-2/Tier-3 and rural freshers.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function classifyGeminiUpstreamError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) return err;
  const rawMsg = err instanceof Error ? err.message : String(err || 'Gemini API call failed.');
  const upper = rawMsg.toUpperCase();

  if (upper.includes('API_KEY_INVALID') || upper.includes('PERMISSION_DENIED') || upper.includes('403')) {
    return new AiServiceError(
      'Gemini AI key is not active or lacks permission. Please configure a valid GEMINI_API_KEY in Settings > Secrets.',
      503,
      'API_KEY_INVALID'
    );
  }
  if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('429')) {
    return new AiServiceError(
      'AI Coach request quota reached temporarily. Please wait a moment and try again.',
      429,
      'RESOURCE_EXHAUSTED'
    );
  }
  if (upper.includes('NOT_FOUND') || upper.includes('404')) {
    return new AiServiceError(
      'The configured Gemini AI model endpoint is unavailable right now.',
      502,
      'MODEL_NOT_FOUND'
    );
  }
  return new AiServiceError(
    'Unable to reach Gemini AI right now. Please try again shortly.',
    502,
    'AI_UPSTREAM_ERROR'
  );
}
