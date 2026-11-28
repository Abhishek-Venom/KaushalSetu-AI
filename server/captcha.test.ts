import test from 'node:test';
import assert from 'node:assert/strict';
import { createCaptchaService, CAPTCHA_TTL_MS } from './captcha.ts';

function extractCodeFromSvg(svg: string): string {
  const matches = [...svg.matchAll(/<text[^>]*>([A-Z0-9])<\/text>/g)];
  return matches.map((m) => m[1]).join('');
}

test('captcha issues valid 5-char SVG, validates case-insensitively, and enforces single-use', () => {
  const svc = createCaptchaService();
  const { captchaId } = svc.issueChallenge();
  assert.ok(captchaId);

  const svg = svc.getChallengeSvg(captchaId);
  assert.ok(svg && svg.includes('<svg'));

  const code = extractCodeFromSvg(svg!);
  assert.equal(code.length, 5);

  // Case-insensitive match succeeds once
  const validRes = svc.verifyChallenge(captchaId, code.toLowerCase());
  assert.equal(validRes.valid, true);

  // Replay fails because challenge was consumed
  const replayRes = svc.verifyChallenge(captchaId, code);
  assert.equal(replayRes.valid, false);
});

test('wrong answer consumes challenge and expired challenges fail', () => {
  let fakeNow = 1_700_000_000_000;
  const svc = createCaptchaService({ now: () => fakeNow });

  const first = svc.issueChallenge();
  const wrong = svc.verifyChallenge(first.captchaId, 'WRONG');
  assert.equal(wrong.valid, false);

  // Second challenge expires after TTL
  const second = svc.issueChallenge();
  const secondSvg = svc.getChallengeSvg(second.captchaId)!;
  const secondCode = extractCodeFromSvg(secondSvg);

  fakeNow += CAPTCHA_TTL_MS + 1;
  assert.equal(svc.getChallengeSvg(second.captchaId), null);
  const expired = svc.verifyChallenge(second.captchaId, secondCode);
  assert.equal(expired.valid, false);
});
