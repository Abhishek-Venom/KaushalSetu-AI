import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSkillTestQuestions,
  stripQuestionAnswers,
  gradeSkillTestAttempt,
  SKILL_TEST_DURATION_SECONDS,
  SKILL_TEST_PASS_PERCENT,
} from './skillTests.ts';
import { SKILL_TEST_CATALOG } from '../src/data/skillTestCatalog.ts';
import { ROLE_SKILL_REQUIREMENTS } from '../src/utils/skillMatcher.ts';
import { SAMPLE_JOBS } from '../src/data/sampleJobs.ts';

test('catalog contains 40 skills and every catalog, role, job, and custom skill produces 10 valid 4-option MCQs', () => {
  assert.equal(SKILL_TEST_CATALOG.length, 40);
  assert.equal(SKILL_TEST_DURATION_SECONDS, 600);
  assert.equal(SKILL_TEST_PASS_PERCENT, 60);

  const allSkills = new Set<string>();
  for (const item of SKILL_TEST_CATALOG) {
    assert.equal(item.durationMinutes, 10);
    assert.equal(item.questionCount, 10);
    assert.equal(item.passPercentage, 60);
    allSkills.add(item.name);
  }
  for (const skills of Object.values(ROLE_SKILL_REQUIREMENTS)) {
    for (const s of skills) allSkills.add(s);
  }
  for (const job of SAMPLE_JOBS) {
    for (const s of job.requiredSkills) allSkills.add(s);
  }
  // Custom fallback skill test
  allSkills.add('District Drone Survey');

  for (const skill of allSkills) {
    const questions = getSkillTestQuestions(skill);
    assert.equal(questions.length, 10, `Expected 10 questions for skill: ${skill}`);
    const seenIds = new Set<string>();
    for (const q of questions) {
      assert.ok(q.prompt.length > 10, `Prompt too short for ${skill}`);
      assert.equal(q.options.length, 4, `Expected 4 options for ${skill} (${q.id})`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, `Invalid correctIndex for ${skill}`);
      assert.equal(seenIds.has(q.id), false, `Duplicate question id ${q.id} in ${skill}`);
      seenIds.add(q.id);
    }

    const sanitized = stripQuestionAnswers(questions);
    for (const s of sanitized) {
      assert.equal('correctIndex' in s, false);
    }
  }
});

test('gradeSkillTestAttempt passes at >= 60% (6/10) and fails below 60% (5/10)', () => {
  const questions = getSkillTestQuestions('React');
  assert.equal(questions.length, 10);

  const passAnswers: Record<string, number> = {};
  questions.forEach((q, idx) => {
    passAnswers[q.id] = idx < 6 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });

  const passResult = gradeSkillTestAttempt({ questions, answers: passAnswers, violationReason: null });
  assert.equal(passResult.correctCount, 6);
  assert.equal(passResult.totalQuestions, 10);
  assert.equal(passResult.scorePercent, 60);
  assert.equal(passResult.passed, true);
  assert.equal(passResult.disqualified, false);

  const failAnswers: Record<string, number> = {};
  questions.forEach((q, idx) => {
    failAnswers[q.id] = idx < 5 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });

  const failResult = gradeSkillTestAttempt({ questions, answers: failAnswers, violationReason: null });
  assert.equal(failResult.correctCount, 5);
  assert.equal(failResult.totalQuestions, 10);
  assert.equal(failResult.scorePercent, 50);
  assert.equal(failResult.passed, false);
  assert.equal(failResult.disqualified, false);
});

test('gradeSkillTestAttempt disqualifies and fails on tab_switch or window_blur even with 10/10 correct answers', () => {
  const questions = getSkillTestQuestions('Docker & Containers');
  const perfectAnswers: Record<string, number> = {};
  for (const q of questions) {
    perfectAnswers[q.id] = q.correctIndex;
  }

  const tabResult = gradeSkillTestAttempt({
    questions,
    answers: perfectAnswers,
    violationReason: 'tab_switch',
  });
  assert.equal(tabResult.disqualified, true);
  assert.equal(tabResult.passed, false);
  assert.equal(tabResult.violationReason, 'tab_switch');

  const blurResult = gradeSkillTestAttempt({
    questions,
    answers: perfectAnswers,
    violationReason: 'window_blur',
  });
  assert.equal(blurResult.disqualified, true);
  assert.equal(blurResult.passed, false);
  assert.equal(blurResult.violationReason, 'window_blur');
});
