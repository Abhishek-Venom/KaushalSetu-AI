import type { Application, Job, UserProfile } from '../types';
import { doesSkillMatch } from './skillMatcher';

export interface ProfileMilestone {
  id: string;
  label: string;
  completed: boolean;
  points: number;
  hint: string;
}

export interface ProfileStrengthResult {
  score: number;
  tierLabel: 'Starter' | 'Building' | 'Strong' | 'Job-Ready';
  milestones: ProfileMilestone[];
}

export function calculateProfileStrength(
  user: UserProfile | null,
  applicationsCount: number
): ProfileStrengthResult {
  if (!user) {
    return {
      score: 0,
      tierLabel: 'Starter',
      milestones: [],
    };
  }

  const hasAccountLocation = Boolean(user.name.trim() && user.state.trim() && user.district.trim());
  const hasResume = Boolean(user.resumeUploaded && user.resumeFileName);
  const hasTargetRole = Boolean(user.targetRole && user.targetRole.trim());
  const hasOneVerifiedSkill = user.skills.length >= 1;
  const hasThreeVerifiedSkills = user.skills.length >= 3;
  const hasApplied = applicationsCount >= 1;

  const milestones: ProfileMilestone[] = [
    {
      id: 'location',
      label: 'State, District & Contact Verified',
      completed: hasAccountLocation,
      points: 15,
      hint: 'Complete State & District details',
    },
    {
      id: 'resume',
      label: 'Resume PDF / DOCX Attached',
      completed: hasResume,
      points: 20,
      hint: 'Upload your resume to boost recruiter trust',
    },
    {
      id: 'target-role',
      label: 'Target Career Pathway Selected',
      completed: hasTargetRole,
      points: 10,
      hint: 'Pick your target fresher career pathway',
    },
    {
      id: 'first-skill',
      label: 'Pass 1st Proctored Skill Test',
      completed: hasOneVerifiedSkill,
      points: 20,
      hint: 'Pass an online skill test in a new tab',
    },
    {
      id: 'three-skills',
      label: 'Verify 3+ Skills via Tests',
      completed: hasThreeVerifiedSkills,
      points: 20,
      hint: 'Unlock 60%+ AI match recommendations',
    },
    {
      id: 'first-apply',
      label: 'Submit First Job Application',
      completed: hasApplied,
      points: 15,
      hint: 'Apply to a matching fresher opening',
    },
  ];

  const score = milestones.reduce((sum, item) => sum + (item.completed ? item.points : 0), 0);

  let tierLabel: ProfileStrengthResult['tierLabel'] = 'Starter';
  if (score >= 85) tierLabel = 'Job-Ready';
  else if (score >= 60) tierLabel = 'Strong';
  else if (score >= 35) tierLabel = 'Building';

  return {
    score,
    tierLabel,
    milestones,
  };
}

export interface HighImpactSkillRecommendation {
  skill: string;
  unlocksJobsCount: number;
  sampleCompanies: string[];
}

export function getNextHighImpactSkill(
  userSkills: string[],
  jobs: Job[]
): HighImpactSkillRecommendation | null {
  const tally = new Map<string, { displayName: string; companies: Set<string>; jobIds: Set<string> }>();

  for (const job of jobs) {
    for (const reqSkill of job.requiredSkills) {
      const alreadyHas = userSkills.some((u) => doesSkillMatch(u, reqSkill));
      if (alreadyHas) continue;

      const key = reqSkill.trim().toLowerCase();
      let entry = tally.get(key);
      if (!entry) {
        entry = { displayName: reqSkill, companies: new Set(), jobIds: new Set() };
        tally.set(key, entry);
      }
      entry.jobIds.add(job.id);
      entry.companies.add(job.company);
    }
  }

  let best: HighImpactSkillRecommendation | null = null;
  for (const entry of tally.values()) {
    if (!best || entry.jobIds.size > best.unlocksJobsCount) {
      best = {
        skill: entry.displayName,
        unlocksJobsCount: entry.jobIds.size,
        sampleCompanies: Array.from(entry.companies).slice(0, 3),
      };
    }
  }

  return best;
}

export type CoverNoteTone = 'concise' | 'skills-first' | 'rural-initiative';

export function buildCoverNoteTemplate(
  job: Job,
  candidate: UserProfile | null,
  tone: CoverNoteTone,
  options: { availability?: string; workPreference?: string } = {}
): string {
  const name = candidate?.name || 'a motivated fresher';
  const region =
    candidate?.district && candidate?.state
      ? `${candidate.district}, ${candidate.state}`
      : 'my home district';
  const education = candidate?.education || 'my technical qualification';
  const matched =
    candidate && candidate.skills.length > 0
      ? job.requiredSkills.filter((req) => candidate.skills.some((u) => doesSkillMatch(u, req)))
      : [];
  const skillHighlight =
    matched.length > 0
      ? matched.join(', ')
      : job.requiredSkills.slice(0, 2).join(' and ');
  const availNote = options.availability ? ` I can join ${options.availability.toLowerCase()}.` : '';
  const locNote = options.workPreference ? ` (${options.workPreference}).` : '.';

  if (tone === 'skills-first') {
    return `Dear ${job.company} Hiring Team, I am ${name} (${education}) from ${region}. I have verified proficiency in ${skillHighlight} and am eager to contribute immediately as ${job.title}.${availNote}${locNote}`;
  }

  if (tone === 'rural-initiative') {
    return `Hello ${job.company} Team, as a grassroots graduate from ${region}, I deeply resonate with your work in ${job.category}. With hands-on grounding in ${skillHighlight}, I am excited to bring reliability and community understanding to the ${job.title} role.${availNote}`;
  }

  return `Dear Recruiter, I am writing to express strong interest in the ${job.title} position at ${job.company}. Coming from ${region} with ${education} and skills in ${skillHighlight}, I am ready to learn fast and deliver dependable work.${availNote}`;
}

export function computeCategoryCounts(jobs: Job[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const job of jobs) {
    counts[job.category] = (counts[job.category] || 0) + 1;
  }
  return counts;
}

export const APPLICATION_PIPELINE_STEPS = [
  'Submitted',
  'Under Review',
  'Interview Shortlisted',
  'Offer Extended',
] as const;

export function getApplicationStageIndex(status: Application['status']): number {
  switch (status) {
    case 'Submitted':
      return 0;
    case 'Under Review':
    case 'Assessment Pending':
      return 1;
    case 'Interview Shortlisted':
      return 2;
    case 'Offer Extended':
      return 3;
    default:
      return 0;
  }
}
