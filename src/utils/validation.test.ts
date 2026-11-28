import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeMobileInput,
  validateMobileNumber,
  validateEmail,
  validateResumeFile,
  formatFileSize,
  validatePassword,
  MAX_RESUME_SIZE_BYTES,
} from './validation';

test('sanitizeMobileInput keeps only digits and caps at 10 numbers', () => {
  assert.equal(sanitizeMobileInput('98abc350-41234999'), '9835041234');
  assert.equal(sanitizeMobileInput('12345'), '12345');
  assert.equal(sanitizeMobileInput('!@#$%'), '');
});

test('validateMobileNumber requires exactly 10 digits', () => {
  assert.equal(validateMobileNumber('9835041234').valid, true);
  assert.equal(validateMobileNumber('983504123').valid, false);
  assert.equal(validateMobileNumber('98350412345').valid, false);
  assert.equal(validateMobileNumber('98350abc34').valid, false);
  assert.equal(validateMobileNumber('').valid, false);
});

test('validateEmail enforces proper email format', () => {
  assert.equal(validateEmail('anjali.sharma@gmail.com').valid, true);
  assert.equal(validateEmail('user@kaushalsetu.in').valid, true);
  assert.equal(validateEmail('anjali@').valid, false);
  assert.equal(validateEmail('anjali.gmail.com').valid, false);
  assert.equal(validateEmail('anjali@domain').valid, false);
  assert.equal(validateEmail('anjali @gmail.com').valid, false);
  assert.equal(validateEmail('').valid, false);
});

test('validateResumeFile accepts valid PDF/DOC/DOCX within 5MB and rejects others', () => {
  assert.equal(validateResumeFile({ name: 'Anjali_Resume.pdf', size: 250_000 }).valid, true);
  assert.equal(validateResumeFile({ name: 'CV.DOCX', size: 1_200_000 }).valid, true);
  assert.equal(validateResumeFile({ name: 'CV.doc', size: 500_000 }).valid, true);
  assert.equal(validateResumeFile({ name: 'photo.png', size: 200_000 }).valid, false);
  assert.equal(validateResumeFile({ name: 'script.exe', size: 1000 }).valid, false);
  assert.equal(validateResumeFile({ name: 'huge.pdf', size: MAX_RESUME_SIZE_BYTES + 1 }).valid, false);
  assert.equal(validateResumeFile({ name: 'empty.pdf', size: 0 }).valid, false);
});

test('formatFileSize formats bytes cleanly', () => {
  assert.equal(formatFileSize(500), '500 B');
  assert.equal(formatFileSize(2048), '2 KB');
  assert.equal(formatFileSize(1.5 * 1024 * 1024), '1.5 MB');
});

test('validatePassword requires at least 6 characters', () => {
  assert.equal(validatePassword('secret123').valid, true);
  assert.equal(validatePassword('123456').valid, true);
  assert.equal(validatePassword('12345').valid, false);
  assert.equal(validatePassword('').valid, false);
});
