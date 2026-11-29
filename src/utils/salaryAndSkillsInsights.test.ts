import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateSalaryBreakdown,
  computeSkillMarketDemand,
  analyzeResumeJobFit,
  computeEmployerDirectory,
} from './salaryAndSkillsInsights';
import { SAMPLE_JOBS } from '../data/sampleJobs';
import { SKILL_TEST_CATALOG } from '../data/skillTestCatalog';
import type { UserProfile } from '../types';

const BASE_USER: UserProfile = {
  id: 'u1',
  name: 'Riya Kumari',
  email: 'riya@example.in',
  phone: '+91 9876543210',
  district: 'Patna',
  state: 'Bihar',
  education: 'B.Tech CSE',
  college: 'MIT Muzaffarpur',
  passingYear: '2026',
  targetRole: 'Junior Web Developer',
  skills: ['React', 'JavaScript'],
  certifications: [],
  languages: ['Hindi', 'English'],
  resumeUploaded: true,
  resumeFileName: 'Riya_Resume.pdf',
};

test('estimateSalaryBreakdown calculates rural net savings advantage vs metro cleanly', () => {
  const rural = estimateSalaryBreakdown(360000, 'rural');
  const metro = estimateSalaryBreakdown(360000, 'metro');

  assert.equal(rural.monthlyGross, 30000);
  assert.equal(rural.pfAndDeductions, 2400);
  assert.equal(rural.monthlyInHand, 27600);
  assert.equal(rural.estimatedMonthlySavings > metro.estimatedMonthlySavings, true);
  assert.equal(rural.ruralSavingsDeltaVsMetro, 17000);
});

test('computeSkillMarketDemand ranks active catalog demand and flags verified skills', () => {
  const demand = computeSkillMarketDemand(SAMPLE_JOBS, SKILL_TEST_CATALOG, ['React']);
  assert.equal(demand.length, SKILL_TEST_CATALOG.length);
  const reactEntry = demand.find((d) => d.name === 'React');
  const nodeEntry = demand.find((d) => d.name === 'Node.js & Express');
  assert.ok(reactEntry);
  assert.ok(nodeEntry);
  assert.equal(reactEntry.isVerified, true);
  assert.equal(nodeEntry.isVerified, false);
  assert.equal(reactEntry.totalJobCount > 0, true);
  assert.equal(nodeEntry.totalJobCount > 0, true);
});

test('analyzeResumeJobFit measures ATS readiness from verified skills, extra keywords, and resume', () => {
  const job = SAMPLE_JOBS[0];
  const report = analyzeResumeJobFit(job, BASE_USER, 'HTML5 & CSS3, Git & GitHub');

  assert.equal(report.matchedRequired.length, job.requiredSkills.length);
  assert.equal(report.missingRequired.length, 0);
  assert.equal(report.atsScore >= 85, true);
  assert.equal(report.verdict, 'Strong Fit');
});

test('computeEmployerDirectory aggregates multi-role companies cleanly', () => {
  const directory = computeEmployerDirectory(SAMPLE_JOBS);
  const meghSetu = directory.find((d) => d.company === 'MeghSetu Cloud Systems');
  assert.ok(meghSetu);
  assert.equal(meghSetu.openRolesCount >= 2, true);
  assert.equal(directory.length >= 25, true);
});
