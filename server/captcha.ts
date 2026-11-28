import crypto from 'node:crypto';

export const CAPTCHA_TTL_MS = 5 * 60 * 1000; // 5 minutes
const CAPTCHA_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const CAPTCHA_LENGTH = 5;
const MAX_CHALLENGES = 500;

interface CaptchaEntry {
  answer: string;
  svg: string;
  expiresAt: number;
}

export interface CaptchaVerificationResult {
  valid: boolean;
  error?: string;
}

function randomInt(min: number, maxInclusive: number): number {
  return crypto.randomInt(min, maxInclusive + 1);
}

function buildCaptchaSvg(code: string): string {
  const width = 180;
  const height = 54;
  const glyphPalette = ['#FBBF24', '#FDE68A', '#6EE7B7', '#FFFFFF', '#A7F3D0'];
  const linePalette = ['#1E5045', '#2E7D6B', '#D97706', '#34D399'];

  const noiseLines: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const x1 = randomInt(0, 45);
    const y1 = randomInt(4, height - 4);
    const x2 = randomInt(width - 45, width);
    const y2 = randomInt(4, height - 4);
    const cx = randomInt(45, width - 45);
    const cy = randomInt(4, height - 4);
    const color = linePalette[i % linePalette.length];
    noiseLines.push(
      `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="1.3" stroke-opacity="0.55" />`
    );
  }

  const noiseDots: string[] = [];
  for (let i = 0; i < 24; i += 1) {
    const cx = randomInt(6, width - 6);
    const cy = randomInt(6, height - 6);
    const r = (randomInt(8, 18) / 10).toFixed(1);
    const fill = glyphPalette[i % glyphPalette.length];
    noiseDots.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" fill-opacity="0.28" />`);
  }

  const chars: string[] = [];
  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i];
    const x = 22 + i * 31 + randomInt(-3, 3);
    const y = 36 + randomInt(-4, 4);
    const rotate = randomInt(-18, 18);
    const color = glyphPalette[randomInt(0, glyphPalette.length - 1)];
    const fontSize = randomInt(24, 28);
    chars.push(
      `<text x="${x}" y="${y}" fill="${color}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="${fontSize}" font-weight="800" transform="rotate(${rotate} ${x} ${y})" letter-spacing="1">${ch}</text>`
    );
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Security CAPTCHA challenge">`,
    `<rect width="${width}" height="${height}" rx="8" fill="#0B2620" />`,
    ...noiseLines,
    ...noiseDots,
    ...chars,
    `</svg>`,
  ].join('');
}

export function createCaptchaService(options: { ttlMs?: number; now?: () => number } = {}) {
  const ttlMs = options.ttlMs ?? CAPTCHA_TTL_MS;
  const nowFn = options.now ?? (() => Date.now());
  const challenges = new Map<string, CaptchaEntry>();

  function pruneExpired(): void {
    const now = nowFn();
    for (const [id, entry] of challenges.entries()) {
      if (entry.expiresAt <= now) {
        challenges.delete(id);
      }
    }
    while (challenges.size >= MAX_CHALLENGES) {
      const oldestKey = challenges.keys().next().value;
      if (!oldestKey) break;
      challenges.delete(oldestKey);
    }
  }

  return {
    issueChallenge(): { captchaId: string; expiresAt: number } {
      pruneExpired();
      let code = '';
      for (let i = 0; i < CAPTCHA_LENGTH; i += 1) {
        code += CAPTCHA_ALPHABET[crypto.randomInt(0, CAPTCHA_ALPHABET.length)];
      }
      const captchaId = crypto.randomUUID();
      const expiresAt = nowFn() + ttlMs;
      const svg = buildCaptchaSvg(code);
      challenges.set(captchaId, { answer: code, svg, expiresAt });
      return { captchaId, expiresAt };
    },

    getChallengeSvg(captchaId: string): string | null {
      const entry = challenges.get(captchaId);
      if (!entry) return null;
      if (entry.expiresAt <= nowFn()) {
        challenges.delete(captchaId);
        return null;
      }
      return entry.svg;
    },

    verifyChallenge(captchaId: string | undefined, userInput: string | undefined): CaptchaVerificationResult {
      const cleanId = typeof captchaId === 'string' ? captchaId.trim() : '';
      const cleanInput = typeof userInput === 'string' ? userInput.trim().toUpperCase() : '';

      if (!cleanId || !cleanInput) {
        return { valid: false, error: 'Please enter the CAPTCHA characters shown in the box.' };
      }

      const entry = challenges.get(cleanId);
      // Single-use: always consume the challenge immediately so it cannot be brute-forced or replayed
      challenges.delete(cleanId);

      if (!entry || entry.expiresAt <= nowFn()) {
        return { valid: false, error: 'CAPTCHA expired. Please solve the refreshed CAPTCHA.' };
      }

      const expectedBuf = Buffer.from(entry.answer, 'utf-8');
      const actualBuf = Buffer.from(cleanInput, 'utf-8');
      if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
        return { valid: false, error: 'Incorrect CAPTCHA characters. Please try the refreshed code.' };
      }

      return { valid: true };
    },
  };
}
