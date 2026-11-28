import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_DURATION_MS,
  SESSION_DURATION_SECONDS,
  computeRemainingSeconds,
  formatSessionCountdown,
  getSessionTimerUrgency,
  isSessionWarning,
} from './sessionTimer.ts';

test('computeRemainingSeconds returns exact clamped seconds until expiry', () => {
  const base = 1_700_000_000_000;
  assert.equal(computeRemainingSeconds(base + SESSION_DURATION_MS, base), SESSION_DURATION_SECONDS);
  assert.equal(computeRemainingSeconds(base + 125_400, base), 126);
  assert.equal(computeRemainingSeconds(base, base), 0);
  assert.equal(computeRemainingSeconds(base - 5_000, base), 0);
  assert.equal(computeRemainingSeconds(null, base), 0);
});

test('formatSessionCountdown formats MM:SS cleanly', () => {
  assert.equal(formatSessionCountdown(1800), '30:00');
  assert.equal(formatSessionCountdown(1799), '29:59');
  assert.equal(formatSessionCountdown(65), '01:05');
  assert.equal(formatSessionCountdown(9), '00:09');
  assert.equal(formatSessionCountdown(0), '00:00');
  assert.equal(formatSessionCountdown(-10), '00:00');
});

test('getSessionTimerUrgency & isSessionWarning handle 2-minute red light and 1-minute blinking red light', () => {
  // Normal above 2 minutes (> 120s)
  assert.equal(getSessionTimerUrgency(1800), 'normal');
  assert.equal(getSessionTimerUrgency(121), 'normal');
  assert.equal(isSessionWarning(121), false);

  // Final 2 minutes (120s..61s): steady red light ('warning')
  assert.equal(getSessionTimerUrgency(120), 'warning');
  assert.equal(getSessionTimerUrgency(90), 'warning');
  assert.equal(getSessionTimerUrgency(61), 'warning');
  assert.equal(isSessionWarning(120), true);
  assert.equal(isSessionWarning(61), true);

  // Final 1 minute (60s..1s): blinking red light ('critical')
  assert.equal(getSessionTimerUrgency(60), 'critical');
  assert.equal(getSessionTimerUrgency(30), 'critical');
  assert.equal(getSessionTimerUrgency(1), 'critical');
  assert.equal(isSessionWarning(60), true);
  assert.equal(isSessionWarning(1), true);

  // Expired (0s)
  assert.equal(getSessionTimerUrgency(0), 'normal');
  assert.equal(isSessionWarning(0), false);
});
