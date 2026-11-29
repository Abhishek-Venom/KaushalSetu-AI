import type { Job, UserProfile } from '../types';
import type { SkillCatalogItem } from '../data/skillTestCatalog';
import { doesSkillMatch } from './skillMatcher';

export type CityTier = 'rural' | 'tier2' | 'metro';

export interface SalaryBreakdown {
  annualCtcInr: number;
  cityTier: CityTier;
  monthlyGross: number;
  pfAndDeductions: number;
  monthlyInHand: number;
  estimatedLivingExpense: number;
  estimatedMonthlySavings: number;
  ruralSavingsDeltaVsMetro: number;
}

const LIVING_COST_BY_TIER: Record<CityTier, number> = {
  rural: 5500,
  tier2: 11500,
  metro: 22500,
};

export function estimateSalaryBreakdown(
  annualCtcInr: number,
  cityTier: CityTier
): SalaryBreakdown {
  const safeAnnual = Math.max(120000, Math.round(annualCtcInr));
  const monthlyGross = Math.round(safeAnnual / 12);
  // Fresher stipends below ₹18,000/month typically skip PF deductions; salaried roles estimate ~8% EPF/PT
  const pfAndDeductions = monthlyGross >= 18000 ? Math.round(monthlyGross * 0.08) : 0;
  const monthlyInHand = Math.max(0, monthlyGross - pfAndDeductions);
  const estimatedLivingExpense = LIVING_COST_BY_TIER[cityTier];
  const estimatedMonthlySavings = monthlyInHand - estimatedLivingExpense;
  const ruralSavingsDeltaVsMetro = LIVING_COST_BY_TIER.metro - LIVING_COST_BY_TIER.rural;

  return {
    annualCtcInr: safeAnnual,
    cityTier,
    monthlyGross,
    pfAndDeductions,
    monthlyInHand,
    estimatedLivingExpense,
    estimatedMonthlySavings,
    ruralSavingsDeltaVsMetro,
  };
}

export interface SkillMarketDemandItem {
  name: string;
  category: SkillCatalogItem['category'];
  durationMinutes: number;
  passPercentage: number;
  questionCount: number;
  requiredJobCount: number;
  totalJobCount: number;
  avgSalaryInr: number;
  sampleCompanies: string[];
  isVerified: boolean;
}

export function computeSkillMarketDemand(
  jobs: Job[],
  catalog: SkillCatalogItem[],
  userSkills: string[]
): SkillMarketDemandItem[] {
  const results: SkillMarketDemandItem[] = catalog.map((item) => {
    let requiredJobCount = 0;
    let totalJobCount = 0;
    let salarySum = 0;
    const companies = new Set<string>();

    for (const job of jobs) {
      const inRequired = job.requiredSkills.some((s) => doesSkillMatch(s, item.name));
      const inPreferred = job.preferredSkills.some((s) => doesSkillMatch(s, item.name));
      if (inRequired || inPreferred) {
        totalJobCount += 1;
        if (inRequired) requiredJobCount += 1;
        salarySum += job.salaryMinNum;
        companies.add(job.company);
      }
    }

    const avgSalaryInr = totalJobCount > 0 ? Math.round(salarySum / totalJobCount) : 0;
    const isVerified = userSkills.some((u) => doesSkillMatch(u, item.name));

    return {
      name: item.name,
      category: item.category,
      durationMinutes: item.durationMinutes,
      passPercentage: item.passPercentage,
      questionCount: item.questionCount,
      requiredJobCount,
      totalJobCount,
      avgSalaryInr,
      sampleCompanies: Array.from(companies).slice(0, 3),
      isVerified,
    };
  });

  return results.sort((a, b) => b.totalJobCount - a.totalJobCount || b.avgSalaryInr - a.avgSalaryInr);
}

export interface ResumeAtsAnalysis {
  atsScore: number;
  verdict: 'Strong Fit' | 'Moderate Fit' | 'Needs Skill Bridge';
  matchedRequired: string[];
  missingRequired: string[];
  matchedPreferred: string[];
  hasResumeAttached: boolean;
  recommendations: string[];
}

export function analyzeResumeJobFit(
  job: Job,
  user: UserProfile | null,
  extraKeywordsText: string
): ResumeAtsAnalysis {
  const extraTokens = extraKeywordsText
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const candidateSkills = Array.from(new Set([...(user?.skills || []), ...extraTokens]));
  const matchedRequired = job.requiredSkills.filter((req) =>
    candidateSkills.some((cand) => doesSkillMatch(cand, req))
  );
  const missingRequired = job.requiredSkills.filter(
    (req) => !matchedRequired.includes(req)
  );
  const matchedPreferred = job.preferredSkills.filter((pref) =>
    candidateSkills.some((cand) => doesSkillMatch(cand, pref))
  );

  const reqRatio =
    job.requiredSkills.length > 0 ? matchedRequired.length / job.requiredSkills.length : 1;
  const prefRatio =
    job.preferredSkills.length > 0 ? matchedPreferred.length / job.preferredSkills.length : 1;
  const hasResumeAttached = Boolean(user?.resumeUploaded && user?.resumeFileName);

  const atsScore = Math.min(
    100,
    Math.round(reqRatio * 75 + prefRatio * 15 + (hasResumeAttached ? 10 : 0))
  );

  let verdict: ResumeAtsAnalysis['verdict'] = 'Needs Skill Bridge';
  if (atsScore >= 70) verdict = 'Strong Fit';
  else if (atsScore >= 45) verdict = 'Moderate Fit';

  const recommendations: string[] = [];
  if (!hasResumeAttached) {
    recommendations.push('Attach a PDF/DOCX resume to gain +10 ATS completeness points.');
  }
  if (missingRequired.length > 0) {
    recommendations.push(
      `Pass proctored online tests for ${missingRequired.slice(0, 2).join(' and ')} to verify required skills.`
    );
  }
  if (matchedPreferred.length === 0 && job.preferredSkills.length > 0) {
    recommendations.push(
      `Highlight any project exposure in ${job.preferredSkills[0]} inside your application pitch.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push('Your profile strongly matches this opening—apply now with your tailored pitch.');
  }

  return {
    atsScore,
    verdict,
    matchedRequired,
    missingRequired,
    matchedPreferred,
    hasResumeAttached,
    recommendations,
  };
}

export interface EmployerDirectoryItem {
  company: string;
  logoText: string;
  logoBgColor: string;
  aboutCompany: string;
  openRolesCount: number;
  totalVacancies: number;
  workModes: string[];
  states: string[];
  topSkills: string[];
  minSalaryInr: number;
}

export function computeEmployerDirectory(jobs: Job[]): EmployerDirectoryItem[] {
  const byCompany = new Map<
    string,
    {
      company: string;
      logoText: string;
      logoBgColor: string;
      aboutCompany: string;
      openRolesCount: number;
      totalVacancies: number;
      workModes: Set<string>;
      states: Set<string>;
      skills: Set<string>;
      minSalaryInr: number;
    }
  >();

  for (const job of jobs) {
    let entry = byCompany.get(job.company);
    if (!entry) {
      entry = {
        company: job.company,
        logoText: job.companyLogoText,
        logoBgColor: job.logoBgColor,
        aboutCompany: job.aboutCompany,
        openRolesCount: 0,
        totalVacancies: 0,
        workModes: new Set(),
        states: new Set(),
        skills: new Set(),
        minSalaryInr: job.salaryMinNum,
      };
      byCompany.set(job.company, entry);
    }
    entry.openRolesCount += 1;
    entry.totalVacancies += job.vacancies;
    entry.workModes.add(job.workMode);
    entry.states.add(job.state);
    entry.minSalaryInr = Math.min(entry.minSalaryInr, job.salaryMinNum);
    for (const s of job.requiredSkills) entry.skills.add(s);
  }

  return Array.from(byCompany.values())
    .map((item) => ({
      company: item.company,
      logoText: item.logoText,
      logoBgColor: item.logoBgColor,
      aboutCompany: item.aboutCompany,
      openRolesCount: item.openRolesCount,
      totalVacancies: item.totalVacancies,
      workModes: Array.from(item.workModes),
      states: Array.from(item.states),
      topSkills: Array.from(item.skills).slice(0, 4),
      minSalaryInr: item.minSalaryInr,
    }))
    .sort((a, b) => b.openRolesCount - a.openRolesCount || b.totalVacancies - a.totalVacancies);
}
