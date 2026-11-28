import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProfileStrength,
  getNextHighImpactSkill,
  buildCoverNoteTemplate,
  computeCategoryCounts,
  getApplicationStageIndex,
} from './careerInsights.ts';
import { SAMPLE_JOBS } from '../data/sampleJobs.ts';
import type { UserProfile } from '../types/index.ts';

const baseUser: UserProfile = {
  id: 'u-1',
  name: 'Riya Verma',
  email: 'riya@example.com',
  phone: '+91 9876543210',
  district: 'Patna',
  state: 'Bihar',
  education: 'B.Tech CSE',
  college: 'Regional Institute',
  passingYear: '2026',
  targetRole: 'Junior Web Developer',
  skills: [],
  certifications: [],
  languages: ['Hindi', 'English'],
  resumeUploaded: false,
};

test('calculateProfileStrength scores empty vs job-ready candidate accurately', () => {
  const starter = calculateProfileStrength(baseUser, 0);
  assert.equal(starter.score, 25); // location(15) + targetRole(10)
  assert.equal(starter.tierLabel, 'Starter');

  const jobReady = calculateProfileStrength(
    {
      ...baseUser,
      resumeUploaded: true,
      resumeFileName: 'Riya_CV.pdf',
      skills: ['HTML5 & CSS3', 'JavaScript', 'React'],
    },
    2
  );
  assert.equal(jobReady.score, 100);
  assert.equal(jobReady.tierLabel, 'Job-Ready');
});

test('getNextHighImpactSkill recommends highest-leverage unverified skill and excludes verified ones', () => {
  const firstPick = getNextHighImpactSkill([], SAMPLE_JOBS);
  assert.ok(firstPick);
  assert.ok(firstPick.unlocksJobsCount >= 4);

  const afterPick = getNextHighImpactSkill([firstPick.skill], SAMPLE_JOBS);
  assert.ok(afterPick);
  assert.notEqual(afterPick.skill.toLowerCase(), firstPick.skill.toLowerCase());
});

test('buildCoverNoteTemplate personalizes company, candidate region, and matched skills', () => {
  const job = SAMPLE_JOBS[0];
  const note = buildCoverNoteTemplate(
    job,
    { ...baseUser, skills: ['React'] },
    'skills-first',
    { availability: 'Immediately', workPreference: 'Ready to Relocate' }
  );
  assert.ok(note.includes(job.company));
  assert.ok(note.includes('Patna, Bihar'));
  assert.ok(note.includes('React'));
  assert.ok(note.includes('immediately'));
});

test('computeCategoryCounts and getApplicationStageIndex match domain expectations', () => {
  const counts = computeCategoryCounts(SAMPLE_JOBS);
  assert.equal(
    Object.values(counts).reduce((a, b) => a + b, 0),
    SAMPLE_JOBS.length
  );
  assert.equal(getApplicationStageIndex('Submitted'), 0);
  assert.equal(getApplicationStageIndex('Under Review'), 1);
  assert.equal(getApplicationStageIndex('Assessment Pending'), 1);
  assert.equal(getApplicationStageIndex('Interview Shortlisted'), 2);
  assert.equal(getApplicationStageIndex('Offer Extended'), 3);
});
