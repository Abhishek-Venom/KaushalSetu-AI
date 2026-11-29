import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AiServiceError,
  buildCareerCoachPrompt,
  classifyGeminiUpstreamError,
  isConfiguredGeminiApiKey,
  mergeUserContext,
  validateCareerCoachInput,
  validateCoverNoteInput,
  validateMockInterviewInput,
  validateRoadmapInput,
} from './aiHelpers.ts';
import type { UserProfile } from '../src/types/index.ts';

test('isConfiguredGeminiApiKey rejects blank and placeholder values', () => {
  assert.equal(isConfiguredGeminiApiKey(undefined), false);
  assert.equal(isConfiguredGeminiApiKey(''), false);
  assert.equal(isConfiguredGeminiApiKey('MY_GEMINI_API_KEY'), false);
  assert.equal(isConfiguredGeminiApiKey('short'), false);
  assert.equal(isConfiguredGeminiApiKey('AIzaSyDemoValidLookingKey12345'), true);
});

test('validateCareerCoachInput enforces question bounds and trims fields', () => {
  assert.throws(
    () => validateCareerCoachInput({ question: 'hi' }),
    (err) => err instanceof AiServiceError && err.statusCode === 400
  );

  const valid = validateCareerCoachInput({
    question: '  How do I prepare for a React fresher interview from Patna?  ',
    targetRole: ' Junior Web Developer ',
    verifiedSkills: ['React', 'HTML5 & CSS3'],
  });
  assert.equal(valid.question, 'How do I prepare for a React fresher interview from Patna?');
  assert.equal(valid.targetRole, 'Junior Web Developer');
  assert.deepEqual(valid.verifiedSkills, ['React', 'HTML5 & CSS3']);
});

test('validateMockInterviewInput checks answer length on evaluate-answer', () => {
  assert.throws(
    () =>
      validateMockInterviewInput({
        action: 'evaluate-answer',
        jobTitle: 'Junior Web Developer',
        question: 'Explain React state',
        candidateAnswer: 'short',
      }),
    (err) => err instanceof AiServiceError && err.statusCode === 400
  );

  const validGen = validateMockInterviewInput({
    action: 'generate-question',
    jobTitle: 'Solar Technician',
    requiredSkills: ['Solar PV Installation', 'Electrical Safety'],
  });
  assert.equal(validGen.action, 'generate-question');
  assert.equal(validGen.jobTitle, 'Solar Technician');
});

test('validateCoverNoteInput & validateRoadmapInput require essential fields', () => {
  assert.throws(() => validateCoverNoteInput({ jobTitle: 'Dev', company: '' }), AiServiceError);
  assert.throws(() => validateRoadmapInput({ targetRole: '' }), AiServiceError);

  const cover = validateCoverNoteInput({
    jobTitle: 'Junior Web Developer',
    company: 'GraminTech Solutions',
    verifiedSkills: ['React'],
  });
  assert.equal(cover.company, 'GraminTech Solutions');
});

test('mergeUserContext enriches input from signed-in UserProfile without overriding explicit input', () => {
  const sampleUser: UserProfile = {
    id: 'u1',
    name: 'Asha Devi',
    email: 'asha@example.com',
    phone: '+91 9876543210',
    state: 'Bihar',
    district: 'Gaya',
    education: 'B.Tech CSE',
    college: 'Gaya Engineering College',
    passingYear: '2025',
    targetRole: 'Junior Web Developer',
    skills: ['React', 'Git & GitHub'],
    certifications: [],
    languages: ['Hindi', 'English'],
    resumeUploaded: false,
  };

  const merged = mergeUserContext(
    { question: 'How to get remote jobs?', state: '', district: '', verifiedSkills: [] },
    sampleUser
  );
  assert.equal(merged.state, 'Bihar');
  assert.equal(merged.district, 'Gaya');
  assert.deepEqual(merged.verifiedSkills, ['React', 'Git & GitHub']);

  const prompt = buildCareerCoachPrompt(merged);
  assert.match(prompt, /Gaya, Bihar/);
  assert.match(prompt, /React, Git & GitHub/);
});

test('classifyGeminiUpstreamError maps API key and quota failures cleanly', () => {
  const keyErr = classifyGeminiUpstreamError(new Error('403 PERMISSION_DENIED'));
  assert.equal(keyErr.statusCode, 503);
  assert.equal(keyErr.code, 'API_KEY_INVALID');

  const quotaErr = classifyGeminiUpstreamError(new Error('429 RESOURCE_EXHAUSTED'));
  assert.equal(quotaErr.statusCode, 429);
  assert.equal(quotaErr.code, 'RESOURCE_EXHAUSTED');
});
