import type { SkillTestQuestion, SkillTestViolationReason } from '../src/types/index.ts';
import { normalizeSkill } from '../src/utils/skillMatcher.ts';
import {
  QUESTION_BANK_SOFTWARE,
  type SkillQuestionWithAnswer,
} from './skillQuestionBanksA.ts';
import { QUESTION_BANK_DOMAIN } from './skillQuestionBanksB.ts';

export type { SkillQuestionWithAnswer };

export const SKILL_TEST_DURATION_SECONDS = 10 * 60; // 10 minutes
export const SKILL_TEST_PASS_PERCENT = 60; // 6/10 correct required

const QUESTION_BANK: Record<string, SkillQuestionWithAnswer[]> = {
  ...QUESTION_BANK_SOFTWARE,
  ...QUESTION_BANK_DOMAIN,
};

function resolveQuestionSet(skillName: string): SkillQuestionWithAnswer[] {
  const norm = normalizeSkill(skillName);

  if (QUESTION_BANK[norm]) {
    return QUESTION_BANK[norm];
  }

  // Ordered domain aliases (more specific matches first)
  if (norm.includes('next') || norm.includes('tailwind')) return QUESTION_BANK['next js tailwind css'];
  if (norm.includes('java') && !norm.includes('javascript')) return QUESTION_BANK['java spring boot'];
  if (norm.includes('spring boot')) return QUESTION_BANK['java spring boot'];
  if (norm.includes('docker') || norm.includes('container')) return QUESTION_BANK['docker containers'];
  if (norm.includes('node') || norm.includes('express')) return QUESTION_BANK['node js express'];
  if (norm.includes('flutter') || norm.includes('mobile ui')) return QUESTION_BANK['flutter mobile ui'];
  if (norm.includes('cyber') || norm.includes('soc') || norm.includes('security')) {
    return QUESTION_BANK['cybersecurity fundamentals'];
  }
  if (norm.includes('cloud') || norm.includes('aws') || norm.includes('azure')) {
    return QUESTION_BANK['cloud computing aws azure'];
  }
  if (norm.includes('typescript')) return QUESTION_BANK['typescript'];
  if (norm.includes('linux') || norm.includes('shell')) return QUESTION_BANK['linux basics'];
  if (norm.includes('responsive')) return QUESTION_BANK['responsive design'];
  if (norm.includes('rest') || norm.includes('api')) return QUESTION_BANK['rest apis'];
  if (norm.includes('react')) return QUESTION_BANK['react'];
  if (norm.includes('javascript') || norm === 'js') return QUESTION_BANK['javascript'];
  if (norm.includes('html') || norm.includes('css')) return QUESTION_BANK['html5 css3'];
  if (norm.includes('git')) return QUESTION_BANK['git github'];

  if (norm.includes('numpy') || norm.includes('pandas')) return QUESTION_BANK['numpy pandas'];
  if (norm.includes('machine learning')) return QUESTION_BANK['machine learning basics'];
  if (norm.includes('power bi') || norm.includes('visualization')) {
    return QUESTION_BANK['power bi data visualization'];
  }
  if (norm.includes('playwright') || norm.includes('automation')) {
    return QUESTION_BANK['playwright test automation'];
  }
  if (norm.includes('bug') || norm.includes('jira')) return QUESTION_BANK['bug tracking jira excel'];
  if (norm.includes('test case')) return QUESTION_BANK['test case creation'];
  if (norm.includes('web application')) return QUESTION_BANK['web application fundamentals'];
  if (norm.includes('test') || norm.includes('attention')) return QUESTION_BANK['manual testing concepts'];
  if (norm.includes('python')) return QUESTION_BANK['python'];
  if (norm.includes('sql') || norm.includes('database')) return QUESTION_BANK['sql'];
  if (norm.includes('data structure') || norm.includes('problem solving')) {
    return QUESTION_BANK['data structures'];
  }

  if (norm.includes('tally') || norm.includes('gst')) return QUESTION_BANK['tally prime gst accounting'];
  if (norm.includes('grievance') || norm.includes('customer relations')) {
    return QUESTION_BANK['customer grievance handling'];
  }
  if (norm.includes('form filling') || norm.includes('documentation')) {
    if (norm.includes('kyc')) return QUESTION_BANK['kyc documentation'];
    return QUESTION_BANK['online form filling documentation'];
  }
  if (norm.includes('kyc')) return QUESTION_BANK['kyc documentation'];
  if (norm.includes('financial') || norm.includes('banking')) return QUESTION_BANK['financial literacy'];
  if (norm.includes('marketing') || norm.includes('seo')) return QUESTION_BANK['digital marketing seo'];
  if (norm.includes('excel') || norm.includes('ms office') || norm.includes('data entry')) {
    return QUESTION_BANK['ms office excel'];
  }

  if (norm.includes('ev charging') || norm.includes('battery')) {
    return QUESTION_BANK['ev charging battery maintenance'];
  }
  if (norm.includes('preventive') || norm.includes('safety') || norm.includes('troubleshoot')) {
    return QUESTION_BANK['preventive maintenance safety'];
  }
  if (norm.includes('electrical') || norm.includes('multimeter') || norm.includes('circuit')) {
    return QUESTION_BANK['basic electrical circuitry'];
  }
  if (norm.includes('gps') || norm.includes('gis') || norm.includes('surveying')) {
    return QUESTION_BANK['basic gps gis mapping'];
  }
  if (norm.includes('solar')) return QUESTION_BANK['solar panel installation basics'];
  if (norm.includes('farmer') || norm.includes('agricult')) return QUESTION_BANK['farmer communication'];
  if (norm.includes('computer') || norm.includes('internet') || norm.includes('smartphone') || norm.includes('web')) {
    return QUESTION_BANK['basic computer operations'];
  }

  // Structured 10-question assessment fallback for any custom/field skill added by Admin
  const cleanLabel = skillName.trim() || 'Core Competency';
  return [
    {
      id: `${norm}-1`,
      prompt: `In a workplace setting, what demonstrates verified proficiency in "${cleanLabel}"?`,
      options: [
        'Applying standard operating procedures accurately and documenting outcomes',
        'Guessing steps without verifying results',
        'Skipping quality checks to save time',
        'Copying unverified work from another project',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-2`,
      prompt: `When encountering an unexpected issue while applying "${cleanLabel}", what is the best first step?`,
      options: [
        'Ignore the issue and proceed',
        'Diagnose the root cause systematically using checklists and logs',
        'Blame external tools immediately',
        'Delete recent records',
      ],
      correctIndex: 1,
    },
    {
      id: `${norm}-3`,
      prompt: `Why do employers require standardized verification for "${cleanLabel}" on rural fresher applications?`,
      options: [
        'To favor metro city colleges',
        'To confirm hands-on readiness regardless of college tier',
        'To reject all diploma holders',
        'To increase form length',
      ],
      correctIndex: 1,
    },
    {
      id: `${norm}-4`,
      prompt: `Which habit ensures consistent quality when executing "${cleanLabel}" tasks on the job?`,
      options: [
        'Reviewing outputs against requirements before final submission',
        'Avoiding supervisor feedback',
        'Working without clear requirements',
        'Ignoring safety or accuracy metrics',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-5`,
      prompt: `How should you keep your "${cleanLabel}" competency up to date after onboarding?`,
      options: [
        'Stop learning after day one',
        'Practice real scenarios and complete certified refresher modules',
        'Avoid new tools completely',
        'Delegate every technical task',
      ],
      correctIndex: 1,
    },
    {
      id: `${norm}-6`,
      prompt: `When working with a team on a "${cleanLabel}" deliverable, what prevents handoff mistakes?`,
      options: [
        'Sharing clear status notes, assumptions, and verified checkpoints with teammates',
        'Hiding blockers until the deadline passes',
        'Working silently without agreeing on goals',
        'Deleting shared documentation',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-7`,
      prompt: `If a stakeholder asks for an unfamiliar edge case involving "${cleanLabel}", what is the professional response?`,
      options: [
        'Verify official references/guidelines, test safely, and confirm expectations clearly',
        'Invent unsupported claims confidently',
        'Ignore the requirement completely',
        'Skip validation before delivery',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-8`,
      prompt: `What role do checklists and standard templates play in "${cleanLabel}" workflows?`,
      options: [
        'They reduce human error and ensure repeatable compliance across districts',
        'They prevent tracking progress',
        'They replace real verification with guesswork',
        'They double mistake rates deliberately',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-9`,
      prompt: `During peak workload in "${cleanLabel}" tasks, how should accuracy and speed be balanced?`,
      options: [
        'Prioritize critical compliance/safety steps while organizing batches cleanly',
        'Skip final verification to rush submissions',
        'Leave half the required fields blank',
        'Turn off error notifications',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-10`,
      prompt: `What makes a portfolio example or project record in "${cleanLabel}" trustworthy to recruiters?`,
      options: [
        'Measurable outcomes, clear personal contribution, and verifiable supporting artifacts',
        'Exaggerated claims without evidence',
        'Copied screenshots from unrelated apps',
        'Vague one-word titles',
      ],
      correctIndex: 0,
    },
  ];
}

export function getSkillTestQuestions(skillName: string): SkillQuestionWithAnswer[] {
  return resolveQuestionSet(skillName).map((q) => ({
    ...q,
    options: [...q.options],
  }));
}

export function stripQuestionAnswers(questions: SkillQuestionWithAnswer[]): SkillTestQuestion[] {
  return questions.map(({ id, prompt, options }) => ({
    id,
    prompt,
    options: [...options],
  }));
}

export interface GradeAttemptInput {
  questions: SkillQuestionWithAnswer[];
  answers: Record<string, number>;
  violationReason?: SkillTestViolationReason | null;
}

export interface GradeAttemptResult {
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  passed: boolean;
  disqualified: boolean;
  violationReason: SkillTestViolationReason | null;
}

export function gradeSkillTestAttempt(input: GradeAttemptInput): GradeAttemptResult {
  const totalQuestions = input.questions.length;
  const violation = input.violationReason ?? null;
  const isCheatViolation = violation === 'tab_switch' || violation === 'window_blur';

  let correctCount = 0;
  for (const q of input.questions) {
    const selected = input.answers?.[q.id];
    if (typeof selected === 'number' && selected === q.correctIndex) {
      correctCount += 1;
    }
  }

  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  if (isCheatViolation) {
    return {
      correctCount,
      totalQuestions,
      scorePercent,
      passed: false,
      disqualified: true,
      violationReason: violation,
    };
  }

  const passed = totalQuestions > 0 && scorePercent >= SKILL_TEST_PASS_PERCENT;
  return {
    correctCount,
    totalQuestions,
    scorePercent,
    passed,
    disqualified: false,
    violationReason: violation,
  };
}
