import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  AiServiceError,
  buildCareerCoachPrompt,
  classifyGeminiUpstreamError,
  isConfiguredGeminiApiKey,
  type CareerCoachRequestInput,
  type CoverNoteRequestInput,
  type MockInterviewRequestInput,
  type RoadmapRequestInput,
} from './aiHelpers.ts';

const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!isConfiguredGeminiApiKey(apiKey)) {
    throw new AiServiceError(
      'Gemini AI is not yet connected. Set GEMINI_API_KEY in Settings > Secrets to use live AI Career Coach features.',
      503,
      'API_KEY_MISSING'
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message.toUpperCase() : String(err);
      const isTransient = msg.includes('500') || msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('TIMEOUT');
      if (!isTransient || i === attempts - 1) {
        throw classifyGeminiUpstreamError(err);
      }
      await new Promise((resolve) => setTimeout(resolve, 350 * (i + 1)));
    }
  }
  throw classifyGeminiUpstreamError(lastErr);
}

export interface CareerCoachReply {
  summary: string;
  actionSteps: string[];
  sampleAnswer: string;
  recommendedSkills: string[];
}

export async function generateCareerCoachReply(input: CareerCoachRequestInput): Promise<CareerCoachReply> {
  const ai = getGeminiClient();
  const prompt = buildCareerCoachPrompt(input);

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction:
          'You are KaushalSetu AI Career Coach, an encouraging mentor helping rural, Tier-2, and Tier-3 Indian engineering, diploma, ITI, and college freshers land verified jobs and remote internships. Give concise, practical, jargon-free guidance in JSON.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'Clear 2-3 sentence direct answer tailored to the candidate.',
            },
            actionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 3 concrete, practical next steps for the candidate.',
            },
            sampleAnswer: {
              type: Type.STRING,
              description: 'A short ready-to-speak interview or recruiter communication example.',
            },
            recommendedSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Up to 4 relevant practical skills or certifications to verify next.',
            },
          },
          required: ['summary', 'actionSteps', 'sampleAnswer', 'recommendedSkills'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<CareerCoachReply>;
    return {
      summary: String(parsed.summary || 'Focus on building verifiable skills and clear project examples.'),
      actionSteps: Array.isArray(parsed.actionSteps) ? parsed.actionSteps.slice(0, 4).map(String) : [],
      sampleAnswer: String(parsed.sampleAnswer || ''),
      recommendedSkills: Array.isArray(parsed.recommendedSkills) ? parsed.recommendedSkills.slice(0, 4).map(String) : [],
    };
  });
}

export interface MockInterviewQuestionReply {
  mode: 'question';
  question: string;
  focusSkill: string;
  hint: string;
}

export interface MockInterviewEvaluationReply {
  mode: 'evaluation';
  scoreOutOf10: number;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
}

export async function generateMockInterviewStep(
  input: MockInterviewRequestInput
): Promise<MockInterviewQuestionReply | MockInterviewEvaluationReply> {
  const ai = getGeminiClient();

  if (input.action === 'generate-question') {
    const skillsList = input.requiredSkills?.length ? input.requiredSkills.join(', ') : 'Core Role Fundamentals';
    return withRetry(async () => {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Create 1 realistic entry-level fresher interview question for "${input.jobTitle}"${
          input.company ? ` at "${input.company}"` : ''
        } covering skills: ${skillsList}. Candidate background: ${
          input.district && input.state ? `${input.district}, ${input.state}` : 'Tier-2/Rural Indian Fresher'
        }.`,
        config: {
          systemInstruction:
            'You are a supportive technical interviewer for Indian campus & rural fresher hiring. Ask practical, clear single questions without trick trivia.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING, description: 'One clear interview question (1-2 sentences).' },
              focusSkill: { type: Type.STRING, description: 'Primary skill or topic evaluated.' },
              hint: { type: Type.STRING, description: 'A 1-sentence structure hint to help the fresher answer.' },
            },
            required: ['question', 'focusSkill', 'hint'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<MockInterviewQuestionReply>;
      return {
        mode: 'question',
        question: String(parsed.question || `Walk me through a practical project or problem you solved for ${input.jobTitle}.`),
        focusSkill: String(parsed.focusSkill || skillsList.split(',')[0] || input.jobTitle),
        hint: String(parsed.hint || 'Explain the situation, the steps you took, and the measurable result.'),
      };
    });
  }

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        `Role: ${input.jobTitle}${input.company ? ` (${input.company})` : ''}`,
        `Interview Question: "${input.question}"`,
        `Candidate Answer: "${input.candidateAnswer}"`,
        `Evaluate fairly as a fresher hiring manager and provide constructive, encouraging feedback.`,
      ].join('\n'),
      config: {
        systemInstruction:
          'You are an encouraging Indian hiring mentor evaluating a fresher mock interview answer. Be fair, specific, and practical.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scoreOutOf10: { type: Type.INTEGER, description: 'Score from 1 to 10.' },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 specific strengths in the candidate answer.',
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 clear, actionable ways to strengthen the answer.',
            },
            modelAnswer: {
              type: Type.STRING,
              description: 'A crisp 3-4 sentence ideal fresher response.',
            },
          },
          required: ['scoreOutOf10', 'strengths', 'improvements', 'modelAnswer'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<MockInterviewEvaluationReply>;
    const rawScore = Number(parsed.scoreOutOf10);
    const clampedScore = Number.isFinite(rawScore) ? Math.min(10, Math.max(1, Math.round(rawScore))) : 7;
    return {
      mode: 'evaluation',
      scoreOutOf10: clampedScore,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3).map(String) : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3).map(String) : [],
      modelAnswer: String(parsed.modelAnswer || ''),
    };
  });
}

export async function generateTailoredCoverNote(input: CoverNoteRequestInput): Promise<{ coverNote: string }> {
  const ai = getGeminiClient();
  const location = input.district && input.state ? `${input.district}, ${input.state}` : input.state || 'India';
  const verified = input.verifiedSkills?.length ? input.verifiedSkills.join(', ') : 'Core academic skills';
  const required = input.requiredSkills?.length ? input.requiredSkills.join(', ') : 'Role competencies';

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        `Write a concise, genuine, human 3-4 sentence application message from candidate "${input.candidateName || 'Candidate'}" (${location}, ${input.education || 'Graduate'}) applying for "${input.jobTitle}" at "${input.company}".`,
        `Candidate's test-verified skills: ${verified}.`,
        `Role required skills: ${required}.`,
        input.availability ? `Joining availability: ${input.availability}.` : '',
        input.workPreference ? `Location preference: ${input.workPreference}.` : '',
        `Keep it under 80 words, crisp, sincere, no fluff or AI buzzwords.`,
      ]
        .filter(Boolean)
        .join('\n'),
      config: {
        systemInstruction:
          'You write brief, authentic job application notes for Indian engineering & diploma freshers. Avoid clichés and keep under 80 words.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coverNote: { type: Type.STRING, description: 'Short 3-4 sentence tailored recruiter message.' },
          },
          required: ['coverNote'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as { coverNote?: string };
    return {
      coverNote: String(parsed.coverNote || '').trim(),
    };
  });
}

export interface BridgeRoadmapReply {
  projectTitle: string;
  projectBrief: string;
  weeklyPlan: string[];
  interviewTip: string;
}

export async function generateBridgeRoadmap(input: RoadmapRequestInput): Promise<BridgeRoadmapReply> {
  const ai = getGeminiClient();
  const acquired = input.acquiredSkills?.length ? input.acquiredSkills.join(', ') : 'None verified yet';
  const missing = input.missingSkills?.length ? input.missingSkills.join(', ') : 'Advanced practical portfolio proof';
  const location = input.district && input.state ? `${input.district}, ${input.state}` : 'Tier-2 / Rural India';

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        `Target Career Role: ${input.targetRole}`,
        `Candidate Region: ${location}`,
        `Verified Skills Already Acquired: ${acquired}`,
        `Missing / Gap Skills: ${missing}`,
        `Design one realistic 2-week practical mini-project and step-by-step action plan that works even on a modest laptop/4G connection and uses free Indian govt/open portals (SWAYAM, NPTEL, Spoken Tutorial, MDN/Official Docs).`,
      ].join('\n'),
      config: {
        systemInstruction:
          'You design practical 2-week skill-bridge mini-projects and study roadmaps for rural and Tier-2 Indian freshers.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projectTitle: { type: Type.STRING, description: 'Clear mini-project title.' },
            projectBrief: { type: Type.STRING, description: '2-sentence description of what the candidate will build or practice.' },
            weeklyPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '4 concise milestone steps spanning 2 weeks.',
            },
            interviewTip: {
              type: Type.STRING,
              description: '1 sentence explaining how to present this project to a recruiter.',
            },
          },
          required: ['projectTitle', 'projectBrief', 'weeklyPlan', 'interviewTip'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<BridgeRoadmapReply>;
    return {
      projectTitle: String(parsed.projectTitle || `${input.targetRole} Proof-of-Skill Mini Project`),
      projectBrief: String(parsed.projectBrief || ''),
      weeklyPlan: Array.isArray(parsed.weeklyPlan) ? parsed.weeklyPlan.slice(0, 4).map(String) : [],
      interviewTip: String(parsed.interviewTip || ''),
    };
  });
}
