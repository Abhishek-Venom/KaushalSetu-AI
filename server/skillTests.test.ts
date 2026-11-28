import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSkillTestQuestions,
  stripQuestionAnswers,
  gradeSkillTestAttempt,
} from './skillTests.ts';
import { ROLE_SKILL_REQUIREMENTS } from '../src/utils/skillMatcher.ts';
import { SAMPLE_JOBS } from '../src/data/sampleJobs.ts';

test('every role and job skill produces 5 valid 4-option MCQs and strips answers for clients', () => {
  const allSkills = new Set<string>();
  for (const skills of Object.values(ROLE_SKILL_REQUIREMENTS)) {
    for (const s of skills) allSkills.add(s);
  }
  for (const job of SAMPLE_JOBS) {
    for (const s of job.requiredSkills) allSkills.add(s);
  }

  for (const skill of allSkills) {
    const questions = getSkillTestQuestions(skill);
    assert.equal(questions.length, 5, `Expected 5 questions for skill: ${skill}`);
    for (const q of questions) {
      assert.ok(q.prompt.length > 10);
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    }

    const sanitized = stripQuestionAnswers(questions);
    for (const s of sanitized) {
      assert.equal('correctIndex' in s, false);
    }
  }
});

test('gradeSkillTestAttempt passes at >= 60% (3/5) and fails below 60%', () => {
  const questions = getSkillTestQuestions('React');

  const passAnswers: Record<string, number> = {};
  questions.forEach((q, idx) => {
    passAnswers[q.id] = idx < 3 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });

  const passResult = gradeSkillTestAttempt({ questions, answers: passAnswers, violationReason: null });
  assert.equal(passResult.correctCount, 3);
  assert.equal(passResult.scorePercent, 60);
  assert.equal(passResult.passed, true);
  assert.equal(passResult.disqualified, false);

  const failAnswers: Record<string, number> = {};
  questions.forEach((q, idx) => {
    failAnswers[q.id] = idx < 2 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });

  const failResult = gradeSkillTestAttempt({ questions, answers: failAnswers, violationReason: null });
  assert.equal(failResult.correctCount, 2);
  assert.equal(failResult.scorePercent, 40);
  assert.equal(failResult.passed, false);
  assert.equal(failResult.disqualified, false);
});

test('gradeSkillTestAttempt disqualifies and fails on tab_switch or window_blur even with 100% correct answers', () => {
  const questions = getSkillTestQuestions('Python');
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
